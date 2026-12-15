
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";

import AppError from "../utils/AppError.js";
import generateDoctorCode from "../utils/generateDoctorCode.js";

// Convert HH:mm into total minutes
const timeToMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

// Validate working hours against consultation duration
const validateSchedule = (availability, duration) => {
  for (const schedule of availability) {
    const workingMinutes =
      timeToMinutes(schedule.endTime) -
      timeToMinutes(schedule.startTime);

    if (workingMinutes < duration) {
      throw new AppError(
        `${schedule.day}: Working hours must accommodate at least one consultation`,
        400
      );
    }
  }
};

// Validate linked doctor account
const validateDoctorUser = async (userId, doctorId = null) => {
  if (!userId) return;

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User account not found", 404);
  }

  if (user.role !== "Doctor") {
    throw new AppError(
      "Only users with the Doctor role can be linked",
      400
    );
  }

  if (!user.active) {
    throw new AppError(
      "Cannot link an inactive user account",
      400
    );
  }

  const filter = {
    user: userId,
  };

  if (doctorId) {
    filter._id = {
      $ne: doctorId,
    };
  }

  const existingDoctor = await Doctor.findOne(filter);

  if (existingDoctor) {
    throw new AppError(
      "This user is already linked to another doctor",
      409
    );
  }
};

// POST /api/doctors
export const createDoctor = async (req, res, next) => {
  try {
    const {
      user,
      availability,
      consultationDuration,
    } = req.body;

    validateSchedule(
      availability,
      consultationDuration
    );

    await validateDoctorUser(user);

    let doctor;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        doctor = await Doctor.create({
          ...req.body,
          doctorCode: generateDoctorCode(),
          createdBy: req.user._id,
        });

        break;
      } catch (error) {
        if (
          error.code !== 11000 ||
          !error.keyPattern?.doctorCode ||
          attempt === 2
        ) {
          throw error;
        }
      }
    }

    res.status(201).json({
      success: true,
      message: "Doctor registered successfully",
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/doctors
export const getDoctors = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        parseInt(req.query.limit, 10) || 10
      )
    );

    const search = String(req.query.search || "")
      .trim()
      .slice(0, 100);

    const department = String(
      req.query.department || ""
    )
      .trim()
      .slice(0, 100);

    const active = req.query.active;

    const filter = {};

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(
        escapedSearch,
        "i"
      );

      filter.$or = [
        { name: regex },
        { doctorCode: regex },
        { specialization: regex },
        { department: regex },
      ];
    }

    if (department) {
      filter.department = department;
    }

    if (active === "true") {
      filter.active = true;
    }

    if (active === "false") {
      filter.active = false;
    }

    const [doctors, total, departments] =
      await Promise.all([
        Doctor.find(filter)
          .populate("user", "name email role active")
          .sort({ createdAt: -1, _id: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),

        Doctor.countDocuments(filter),

        Doctor.distinct("department"),
      ]);

    res.status(200).json({
      success: true,
      doctors,
      departments: departments.sort(),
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

// GET /api/doctors/:id
export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(
      req.params.id
    )
      .populate("user", "name email role active")
      .populate("createdBy", "name role");

    if (!doctor) {
      return next(
        new AppError("Doctor not found", 404)
      );
    }

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/doctors/:id
export const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(
      req.params.id
    );

    if (!doctor) {
      return next(
        new AppError("Doctor not found", 404)
      );
    }

    if (req.body.user !== undefined) {
      await validateDoctorUser(
        req.body.user,
        doctor._id
      );
    }

    const availability =
      req.body.availability ?? doctor.availability;

    const consultationDuration =
      req.body.consultationDuration ??
      doctor.consultationDuration;

    validateSchedule(
      availability,
      consultationDuration
    );

    doctor.set(req.body);

    await doctor.save();

    await doctor.populate(
      "user",
      "name email role active"
    );

    res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/doctors/available-users
export const getDoctorUsers = async (req, res, next) => {
  try {
    const linkedUserIds = await Doctor.distinct(
      "user"
    );

    const users = await User.find({
      role: "Doctor",
      active: true,
      _id: {
        $nin: linkedUserIds,
      },
    })
      .select("name email role")
      .sort({ name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    next(error);
  }
};
