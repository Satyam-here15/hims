import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";

import AppError from "../utils/AppError.js";

import generateSlots, {
  getTodayIST,
} from "../utils/generateSlots.js";

import {
  appointmentSlotsSchema,
} from "../validators/appointmentValidator.js";

// Check whether a slot overlaps an existing appointment
function overlaps(slot, appointment) {
  return (
    slot.startTime < appointment.endTime &&
    slot.endTime > appointment.startTime
  );
}

// GET available appointment slots
export const getAvailableSlots = async (
  req,
  res,
  next
) => {
  try {
    const result = appointmentSlotsSchema.safeParse(
      req.query
    );

    if (!result.success) {
      throw new AppError(
        "Valid doctor ID and date are required",
        400
      );
    }

    const { doctor: doctorId, date } = result.data;

    if (date < getTodayIST()) {
      throw new AppError(
        "Cannot book appointments in the past",
        400
      );
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.active) {
      throw new AppError(
        "Doctor is unavailable",
        404
      );
    }

    const slots = generateSlots(doctor, date);

    const appointments = await Appointment.find({
      doctor: doctorId,
      date,
      status: { $ne: "Cancelled" },
    }).select("startTime endTime");

    const availableSlots = slots.filter(
      (slot) =>
        !appointments.some(
          (appointment) =>
            overlaps(slot, appointment)
        )
    );

    res.status(200).json({
      success: true,
      slots: availableSlots,
    });
  } catch (error) {
    next(error);
  }
};

// POST book appointment
export const createAppointment = async (
  req,
  res,
  next
) => {
  try {
    const {
      patient: patientId,
      doctor: doctorId,
      date,
      startTime,
      reason,
    } = req.body;

    const [patient, doctor] = await Promise.all([
      Patient.findById(patientId),
      Doctor.findById(doctorId),
    ]);

    if (!patient) {
      throw new AppError("Patient not found", 404);
    }

    if (!doctor || !doctor.active) {
      throw new AppError("Doctor is unavailable", 404);
    }

    const slots = generateSlots(doctor, date);

    const selectedSlot = slots.find(
      (slot) => slot.startTime === startTime
    );

    if (!selectedSlot) {
      throw new AppError(
        "Invalid or unavailable time slot",
        400
      );
    }

    const existingAppointment =
      await Appointment.findOne({
        doctor: doctorId,
        date,
        status: { $ne: "Cancelled" },
        startTime: { $lt: selectedSlot.endTime },
        endTime: { $gt: selectedSlot.startTime },
      });

    if (existingAppointment) {
      throw new AppError(
        "This time slot is already booked",
        409
      );
    }

    const appointment = await Appointment.create({
      patient: patientId,
      doctor: doctorId,
      department: doctor.department,
      date,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
      reason,
      consultationFee: doctor.consultationFee,
      bookedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(
        new AppError(
          "This time slot is already booked",
          409
        )
      );
    }

    next(error);
  }
};

// GET appointment list
export const getAppointments = async (
  req,
  res,
  next
) => {
  try {
    const filter = {};

    if (req.user.role === "Doctor") {
      const doctor = await Doctor.findOne({
        user: req.user._id,
      });

      if (!doctor) {
        return res.status(200).json({
          success: true,
          appointments: [],
        });
      }

      filter.doctor = doctor._id;
    }

    if (req.query.date) {
      filter.date = String(req.query.date);
    }

    if (req.query.status) {
      filter.status = String(req.query.status);
    }

    const appointments = await Appointment.find(filter)
      .populate("patient", "name uhid phone")
      .populate(
        "doctor",
        "name department specialization"
      )
      .sort({ date: -1, startTime: 1 })
      .lean();

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH appointment status
export const updateAppointmentStatus = async (
  req,
  res,
  next
) => {
  try {
    const appointment = await Appointment.findById(
      req.params.id
    );

    if (!appointment) {
      throw new AppError(
        "Appointment not found",
        404
      );
    }

    const transitions = {
      Booked: ["Confirmed", "Cancelled"],
      Confirmed: ["Checked-in", "Cancelled"],
      "Checked-in": ["Cancelled"],
      Completed: [],
      Cancelled: [],
    };

    const { status } = req.body;

    if (
      !transitions[appointment.status].includes(status)
    ) {
      throw new AppError(
        `Cannot change ${appointment.status} to ${status}`,
        400
      );
    }

    const updatedAppointment =
      await Appointment.findOneAndUpdate(
        {
          _id: appointment._id,
          status: appointment.status,
        },
        { $set: { status } },
        { new: true, runValidators: true }
      );

    if (!updatedAppointment) {
      throw new AppError(
        "Appointment status has changed. Please refresh.",
        409
      );
    }

    res.status(200).json({
      success: true,
      message: "Appointment status updated",
      appointment: updatedAppointment,
    });
  } catch (error) {
    next(error);
  }
};