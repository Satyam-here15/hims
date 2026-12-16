import mongoose from "mongoose";

const bedSchema = new mongoose.Schema(
  {
    wardName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    roomNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    bedNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    type: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    status: {
      type: String,
      enum: [
        "Available",
        "Occupied",
        "Cleaning",
        "Maintenance",
      ],
      default: "Available",
    },
  },
  { timestamps: true }
);

bedSchema.index(
  { wardName: 1, roomNumber: 1, bedNumber: 1 },
  { unique: true }
);

export default mongoose.model("Bed", bedSchema);