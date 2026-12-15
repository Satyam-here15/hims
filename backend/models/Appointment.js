import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    department: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    startTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    endTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: [
        "Booked",
        "Confirmed",
        "Checked-in",
        "Completed",
        "Cancelled",
      ],
      default: "Booked",
    },

    consultationFee: {
      type: Number,
      required: true,
      min: 0,
    },

    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

appointmentSchema.index(
  {
    doctor: 1,
    date: 1,
    startTime: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: {
        $in: [
          "Booked",
          "Confirmed",
          "Checked-in",
          "Completed",
        ],
      },
    },
  }
);

appointmentSchema.index({ patient: 1, date: -1 });
appointmentSchema.index({ date: 1, status: 1 });

const Appointment = mongoose.model(
  "Appointment",
  appointmentSchema
);

export default Appointment;