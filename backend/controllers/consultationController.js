import mongoose from "mongoose";
import Consultation from "../models/Consultation.js";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import AppError from "../utils/AppError.js";

export const createConsultation = async (req, res, next) => {
  let session;

  try {
    session = await mongoose.startSession();

    let consultation;

    await session.withTransaction(async () => {
      const appointment = await Appointment.findById(
        req.body.appointment
      ).session(session);

      if (!appointment) {
        throw new AppError("Appointment not found", 404);
      }

      if (req.user.role === "Doctor") {
        const doctor = await Doctor.findOne({
          user: req.user._id,
          active: true,
        }).session(session);

        if (
          !doctor ||
          doctor._id.toString() !== appointment.doctor.toString()
        ) {
          throw new AppError(
            "You can only consult your assigned patients",
            403
          );
        }
      }

      if (appointment.status !== "Checked-in") {
        throw new AppError(
          "Only checked-in appointments can be consulted",
          400
        );
      }

      const updatedAppointment =
        await Appointment.findOneAndUpdate(
          {
            _id: appointment._id,
            status: "Checked-in",
          },
          {
            $set: { status: "Completed" },
          },
          {
            new: true,
            runValidators: true,
            session,
          }
        );

      if (!updatedAppointment) {
        throw new AppError(
          "Appointment status has changed",
          409
        );
      }

      const result = await Consultation.create(
        [
          {
            ...req.body,
            patient: appointment.patient,
            doctor: appointment.doctor,
            createdBy: req.user._id,
          },
        ],
        { session }
      );

      consultation = result[0];
    });

    res.status(201).json({
      success: true,
      message: "Consultation completed successfully",
      consultation,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(
        new AppError("Consultation already exists", 409)
      );
    }

    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

export const getConsultations = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role === "Doctor") {
      const doctor = await Doctor.findOne({
        user: req.user._id,
      });

      if (!doctor) {
        return res.json({
          success: true,
          consultations: [],
        });
      }

      filter.doctor = doctor._id;
    }

    const consultations = await Consultation.find(filter)
      .populate("patient", "name uhid")
      .populate("doctor", "name department")
      .populate("appointment", "date startTime status")
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      consultations,
    });
  } catch (error) {
    next(error);
  }
};