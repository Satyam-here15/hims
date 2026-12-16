import mongoose from "mongoose";
import Admission from "../models/Admission.js";
import Discharge from "../models/Discharge.js";
import Bill from "../models/Bill.js";
import Bed from "../models/Bed.js";
import AppError from "../utils/AppError.js";

export const getDischargeCandidates = async (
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
      .sort({ admissionAt: -1 })
      .lean();

    const bills = await Bill.find({
      admission: {
        $in: admissions.map(
          (admission) => admission._id
        ),
      },
    }).lean();

    const billMap = new Map(
      bills.map((bill) => [
        bill.admission.toString(),
        bill,
      ])
    );

    const candidates = admissions.map(
      (admission) => ({
        ...admission,
        bill:
          billMap.get(admission._id.toString()) ||
          null,
      })
    );

    res.json({
      success: true,
      candidates,
    });
  } catch (error) {
    next(error);
  }
};

export const createDischarge = async (
  req,
  res,
  next
) => {
  let session;

  try {
    session = await mongoose.startSession();

    let discharge;

    await session.withTransaction(async () => {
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

      const bill = await Bill.findOne({
        admission: admission._id,
      }).session(session);

      if (!bill || bill.items.length === 0) {
        throw new AppError(
          "Create the final itemized bill before discharge",
          400
        );
      }

      if (
        bill.balance !== 0 ||
        bill.paymentStatus !== "Paid"
      ) {
        throw new AppError(
          "Discharge blocked. Outstanding balance must be paid.",
          409
        );
      }

      const finalizedBill =
        await Bill.findOneAndUpdate(
          {
            _id: bill._id,
            balance: 0,
            paymentStatus: "Paid",
            finalized: { $ne: true },
          },
          {
            $set: { finalized: true },
          },
          { new: true, session }
        );

      if (!finalizedBill) {
        throw new AppError(
          "Bill cannot be finalized",
          409
        );
      }

      const updatedAdmission =
        await Admission.findOneAndUpdate(
          {
            _id: admission._id,
            status: "Admitted",
          },
          {
            $set: { status: "Discharged" },
          },
          {
            new: true,
            session,
            runValidators: true,
          }
        );

      if (!updatedAdmission) {
        throw new AppError(
          "Admission status has changed",
          409
        );
      }

      const releasedBed =
        await Bed.findOneAndUpdate(
          {
            _id: admission.bed,
            status: "Occupied",
          },
          {
            $set: { status: "Available" },
          },
          {
            new: true,
            session,
            runValidators: true,
          }
        );

      if (!releasedBed) {
        throw new AppError(
          "Unable to release allocated bed",
          409
        );
      }

      const result = await Discharge.create(
        [
          {
            admission: admission._id,
            patient: admission.patient,
            bill: bill._id,
            diagnosis: req.body.diagnosis,
            summary: req.body.summary,
            advice: req.body.advice,
            followUp: req.body.followUp,
            dischargeAt: new Date(),
            finalStatus: "Discharged",
            dischargedBy: req.user._id,
          },
        ],
        { session }
      );

      discharge = result[0];
    });

    res.status(201).json({
      success: true,
      message:
        "Patient discharged successfully. Bed released.",
      discharge,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(
        new AppError(
          "Patient has already been discharged",
          409
        )
      );
    }

    next(error);
  } finally {
    if (session) await session.endSession();
  }
};

export const getDischarges = async (
  req,
  res,
  next
) => {
  try {
    const discharges = await Discharge.find()
      .populate("patient", "name uhid")
      .populate({
        path: "admission",
        populate: [
          {
            path: "doctor",
            select: "name department",
          },
          {
            path: "bed",
            select: "wardName roomNumber bedNumber",
          },
        ],
      })
      .populate(
        "bill",
        "grandTotal paidAmount balance paymentStatus"
      )
      .sort({ dischargeAt: -1 })
      .lean();

    res.json({
      success: true,
      discharges,
    });
  } catch (error) {
    next(error);
  }
};