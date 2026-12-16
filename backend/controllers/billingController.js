import mongoose from "mongoose";
import Bill from "../models/Bill.js";
import Payment from "../models/Payment.js";
import Admission from "../models/Admission.js";
import AppError from "../utils/AppError.js";
import calculateBill from "../utils/calculateBill.js";

async function runTransaction(callback) {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      () => callback(session)
    );
  } finally {
    await session.endSession();
  }
}

async function getEditableBill(id, session) {
  const bill = await Bill.findById(id).session(session);

  if (!bill) {
    throw new AppError("Bill not found", 404);
  }
  if (bill.finalized) {
  throw new AppError(
    "Finalized bills cannot be modified",
    409
  );
}

  const admission = await Admission.findOne({
    _id: bill.admission,
    status: "Admitted",
  }).session(session);

  if (!admission) {
    throw new AppError(
      "Discharged patient bills cannot be modified",
      409
    );
  }

  return bill;
}

export const getBillableAdmissions = async (
  req,
  res,
  next
) => {
  try {
    const admissions = await Admission.find({
      status: "Admitted",
    })
      .populate("patient", "name uhid")
      .populate("doctor", "name department")
      .populate("bed")
      .sort({ admissionAt: -1 });

    res.json({ success: true, admissions });
  } catch (error) {
    next(error);
  }
};

export const createBill = async (req, res, next) => {
  try {
    const bill = await runTransaction(async (session) => {
      const admission = await Admission.findOne({
        _id: req.body.admission,
        status: "Admitted",
      }).session(session);

      if (!admission) {
        throw new AppError(
          "Active admission not found",
          404
        );
      }

      const existing = await Bill.findOne({
        admission: admission._id,
      }).session(session);

      if (existing) {
        throw new AppError(
          "Bill already exists for this admission",
          409
        );
      }

      const result = await Bill.create(
        [
          {
            patient: admission.patient,
            admission: admission._id,
            items: [],
            createdBy: req.user._id,
          },
        ],
        { session }
      );

      return result[0];
    });

    res.status(201).json({
      success: true,
      message: "Bill created successfully",
      bill,
    });
  } catch (error) {
    next(error);
  }
};

export const getBills = async (req, res, next) => {
  try {
    const filter = {};

    if (typeof req.query.paymentStatus === "string") {
      filter.paymentStatus = req.query.paymentStatus;
    }

    const bills = await Bill.find(filter)
      .populate("patient", "name uhid")
      .populate("admission", "status admissionAt")
      .sort({ createdAt: -1 });

    res.json({ success: true, bills });
  } catch (error) {
    next(error);
  }
};

export const getBillById = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate("patient", "name uhid")
      .populate("admission", "status admissionAt");

    if (!bill) {
      throw new AppError("Bill not found", 404);
    }

    const payments = await Payment.find({
      bill: bill._id,
    }).sort({ paidAt: -1 });

    res.json({
      success: true,
      bill,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

export const addBillItem = async (req, res, next) => {
  try {
    const bill = await runTransaction(async (session) => {
      const bill = await getEditableBill(
        req.params.id,
        session
      );

      const {
        category,
        description,
        quantity,
        unitPrice,
      } = req.body;

      bill.items.push({
        category,
        description,
        quantity,
        unitPrice,
        amount: quantity * unitPrice,
      });

      calculateBill(bill);

      await bill.save({ session });

      return bill;
    });

    res.json({
      success: true,
      message: "Bill item added",
      bill,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDiscount = async (
  req,
  res,
  next
) => {
  try {
    const bill = await runTransaction(async (session) => {
      const bill = await getEditableBill(
        req.params.id,
        session
      );

      const discount = req.body.discount;

      if (discount > bill.subtotal) {
        throw new AppError(
          "Discount cannot exceed subtotal",
          400
        );
      }

      if (
        bill.subtotal - discount < bill.paidAmount
      ) {
        throw new AppError(
          "Discount would exceed outstanding balance",
          400
        );
      }

      bill.discount = discount;

      calculateBill(bill);

      await bill.save({ session });

      return bill;
    });

    res.json({
      success: true,
      message: "Discount updated",
      bill,
    });
  } catch (error) {
    next(error);
  }
};

export const recordPayment = async (req, res, next) => {
  try {
    const result = await runTransaction(
      async (session) => {
        const bill = await getEditableBill(
          req.params.id,
          session
        );

        const { amount, mode, reference } = req.body;

        if (amount > bill.balance) {
          throw new AppError(
            "Payment cannot exceed outstanding balance",
            400
          );
        }

        const payments = await Payment.create(
          [
            {
              bill: bill._id,
              amount,
              mode,
              reference,
              receivedBy: req.user._id,
            },
          ],
          { session }
        );

        bill.paidAmount += amount;

        calculateBill(bill);

        await bill.save({ session });

        return {
          bill,
          payment: payments[0],
        };
      }
    );

    res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};