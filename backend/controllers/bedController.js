import Bed from "../models/Bed.js";
import AppError from "../utils/AppError.js";

export const createBed = async (req, res, next) => {
  try {
    const bed = await Bed.create(req.body);

    res.status(201).json({
      success: true,
      message: "Bed created successfully",
      bed,
    });
  } catch (error) {
    next(error);
  }
};

export const getBeds = async (req, res, next) => {
  try {
    const filter = {};

    if (typeof req.query.status === "string") {
      filter.status = req.query.status;
    }

    const beds = await Bed.find(filter).sort({
      wardName: 1,
      roomNumber: 1,
      bedNumber: 1,
    });

    res.json({ success: true, beds });
  } catch (error) {
    next(error);
  }
};

export const updateBedStatus = async (
  req,
  res,
  next
) => {
  try {
    const bed = await Bed.findOneAndUpdate(
      {
        _id: req.params.id,
        status: { $ne: "Occupied" },
      },
      {
        $set: { status: req.body.status },
      },
      { new: true, runValidators: true }
    );

    if (!bed) {
      throw new AppError(
        "Bed not found or currently occupied",
        409
      );
    }

    res.json({
      success: true,
      message: "Bed status updated",
      bed,
    });
  } catch (error) {
    next(error);
  }
};