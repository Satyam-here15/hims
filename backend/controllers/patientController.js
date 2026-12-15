import Patient from "../models/Patient.js";

import AppError from "../utils/AppError.js";

import generateUHID from "../utils/generateUHID.js";

// POST /api/patients
export const createPatient = async (req, res, next) => {
  try {
    let patient;

    // Retry in the unlikely event of a UHID collision
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        patient = await Patient.create({
          ...req.body,
          uhid: generateUHID(),
          registeredBy: req.user._id,
        });

        break;
      } catch (error) {
        if (
          error.code !== 11000 ||
          !error.keyPattern?.uhid ||
          attempt === 2
        ) {
          throw error;
        }
      }
    }

    res.status(201).json({
      success: true,
      message: "Patient registered successfully",
      patient,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/patients
export const getPatients = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const search = String(req.query.search || "")
      .trim()
      .slice(0, 100);

    const gender = req.query.gender;

    const filter = {};

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { name: regex },
        { uhid: regex },
        { phone: regex },
      ];
    }

    if (["Male", "Female", "Other"].includes(gender)) {
      filter.gender = gender;
    }

    const [patients, total] = await Promise.all([
      Patient.find(filter)
        .select(
          "uhid name dateOfBirth gender phone bloodGroup createdAt"
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Patient.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      patients,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/patients/:id
export const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(
      req.params.id
    ).populate("registeredBy", "name role");

    if (!patient) {
      return next(
        new AppError("Patient not found", 404)
      );
    }

    res.status(200).json({
      success: true,
      patient,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/patients/:id
export const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!patient) {
      return next(
        new AppError("Patient not found", 404)
      );
    }

    res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      patient,
    });
  } catch (error) {
    next(error);
  }
};