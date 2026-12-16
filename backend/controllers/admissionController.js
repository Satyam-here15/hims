import mongoose from "mongoose";
import Admission from "../models/Admission.js";
import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";
import Bed from "../models/Bed.js";
import AppError from "../utils/AppError.js";

export const createAdmission = async (
  req,
  res,
  next
) => {
  let session;

  try {
    session = await mongoose.startSession();

    let admission;

    await session.withTransaction(async () => {
      const patient = await Patient.findById(
        req.body.patient
      ).session(session);

      if (!patient) {
        throw new AppError("Patient not found", 404);
      }

      const doctor = await Doctor.findOne({
        _id: req.body.doctor,
        active: true,
      }).session(session);

      if (!doctor) {
        throw new AppError(
          "Active doctor not found",
          404
        );
      }

      const existingAdmission =
        await Admission.findOne({
          patient: patient._id,
          status: "Admitted",
        }).session(session);

      if (existingAdmission) {
        throw new AppError(
          "Patient is already admitted",
          409
        );
      }

      const bed = await Bed.findOneAndUpdate(
        {
          _id: req.body.bed,
          status: "Available",
        },
        {
          $set: { status: "Occupied" },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!bed) {
        throw new AppError(
          "Selected bed is not available",
          409
        );
      }

      const result = await Admission.create(
        [
          {
            patient: patient._id,
            doctor: doctor._id,
            bed: bed._id,
            department: doctor.department,
            reason: req.body.reason,
            admissionAt: new Date(),
            status: "Admitted",
            admittedBy: req.user._id,
          },
        ],
        { session }
      );

      admission = result[0];
    });

    res.status(201).json({
      success: true,
      message: "Patient admitted successfully",
      admission,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(
        new AppError(
          "Patient or bed already has an active admission",
          409
        )
      );
    }

    next(error);
  } finally {
    if (session) await session.endSession();
  }
};

export const getAdmissions = async (
  req,
  res,
  next
) => {
  try {
    const filter = {};

    if (typeof req.query.status === "string") {
      filter.status = req.query.status;
    }

    if (req.user.role === "Doctor") {
      const doctor = await Doctor.findOne({
        user: req.user._id,
      });

      if (!doctor) {
        return res.json({
          success: true,
          admissions: [],
        });
      }

      filter.doctor = doctor._id;
    }

    const admissions = await Admission.find(filter)
      .populate("patient", "name uhid phone")
      .populate("doctor", "name department")
      .populate("bed")
      .sort({ admissionAt: -1 })
      .lean();

    res.json({
      success: true,
      admissions,
    });
  } catch (error) {
    next(error);
  }
};