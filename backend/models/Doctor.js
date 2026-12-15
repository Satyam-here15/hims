
import mongoose from "mongoose";

const availabilitySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      required: true,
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
  },
  {
    _id: false,
  }
);

const doctorSchema = new mongoose.Schema(
  {
    doctorCode: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      sparse: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    department: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    specialization: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    qualification: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    experience: {
      type: Number,
      required: true,
      min: 0,
      max: 70,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^\d{10}$/,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    consultationFee: {
      type: Number,
      required: true,
      min: 0,
      max: 1000000,
    },

    consultationDuration: {
      type: Number,
      enum: [10, 15, 20, 30, 45, 60],
      default: 30,
    },

    availability: {
      type: [availabilitySchema],
      default: [],
      validate: {
        validator: function (schedule) {
          const days = schedule.map(
            (item) => item.day
          );

          const uniqueDays =
            new Set(days).size === days.length;

          const validTimings = schedule.every(
            (item) =>
              item.startTime < item.endTime
          );

          return uniqueDays && validTimings;
        },

        message:
          "Availability must contain unique days and valid time ranges",
      },
    },

    active: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

doctorSchema.index({ name: 1 });

doctorSchema.index({
  department: 1,
  active: 1,
});

const Doctor = mongoose.model(
  "Doctor",
  doctorSchema
);

export default Doctor;
