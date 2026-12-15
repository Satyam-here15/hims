
import express from "express";

import {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  getDoctorUsers,
} from "../controllers/doctorController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  authorize,
} from "../middleware/roleMiddleware.js";

import validate from "../middleware/validate.js";

import {
  createDoctorSchema,
  updateDoctorSchema,
} from "../validators/doctorValidator.js";

const router = express.Router();

// All doctor routes require authentication
router.use(protect);

// Get eligible doctor login accounts
router.get(
  "/available-users",
  authorize("Admin"),
  getDoctorUsers
);

// Get all doctors
router.get(
  "/",
  authorize("Admin", "Reception", "Doctor"),
  getDoctors
);

// Register a new doctor
router.post(
  "/",
  authorize("Admin"),
  validate(createDoctorSchema),
  createDoctor
);

// Get doctor by ID
router.get(
  "/:id",
  authorize("Admin", "Reception", "Doctor"),
  getDoctorById
);

// Update doctor information
router.patch(
  "/:id",
  authorize("Admin"),
  validate(updateDoctorSchema),
  updateDoctor
);

export default router;
