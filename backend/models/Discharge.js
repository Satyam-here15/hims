import mongoose from "mongoose";

const dischargeSchema = new mongoose.Schema(
  {
    admission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admission",
      required: true,
      unique: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    bill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bill",
      required: true,
    },
    dischargeAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    diagnosis: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    advice: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    followUp: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    finalStatus: {
      type: String,
      enum: ["Discharged"],
      default: "Discharged",
    },
    dischargedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

dischargeSchema.index({ patient: 1, dischargeAt: -1 });

export default mongoose.model(
  "Discharge",
  dischargeSchema
);