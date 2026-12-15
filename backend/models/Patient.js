import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    uhid: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    dateOfBirth: {
      type: Date,
      required: true,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    bloodGroup: {
      type: String,
      enum: [
        "A+", "A-", "B+", "B-",
        "AB+", "AB-", "O+", "O-", "Unknown",
      ],
      default: "Unknown",
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },

    emergencyContact: {
      name: {
        type: String,
        trim: true,
        default: "",
      },
      phone: {
        type: String,
        trim: true,
        default: "",
      },
      relationship: {
        type: String,
        trim: true,
        default: "",
      },
    },

    allergies: {
      type: String,
      trim: true,
      default: "",
    },

    medicalHistory: {
      type: String,
      trim: true,
      default: "",
    },

    registeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

patientSchema.index({ name: 1 });
patientSchema.index({ phone: 1 });
patientSchema.index({ createdAt: -1 });

const Patient = mongoose.model(
  "Patient",
  patientSchema
);

export default Patient;