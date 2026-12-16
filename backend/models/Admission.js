import mongoose from "mongoose";

const admissionSchema = new mongoose.Schema(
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
    bed: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bed",
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    admissionAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["Admitted", "Discharged"],
      default: "Admitted",
    },
    admittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

admissionSchema.index(
  { bed: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "Admitted" },
  }
);

admissionSchema.index(
  { patient: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "Admitted" },
  }
);

export default mongoose.model(
  "Admission",
  admissionSchema
);