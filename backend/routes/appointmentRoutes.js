import express from "express";

import {
  createAppointment,
  getAppointments,
  getAvailableSlots,
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  authorize,
} from "../middleware/roleMiddleware.js";

import validate from "../middleware/validate.js";

import {
  createAppointmentSchema,
  updateAppointmentStatusSchema,
} from "../validators/appointmentValidator.js";

const router = express.Router();

router.use(protect);

router.get(
  "/slots",
  authorize("Admin", "Reception"),
  getAvailableSlots
);

router.get(
  "/",
  authorize("Admin", "Reception", "Doctor"),
  getAppointments
);

router.post(
  "/",
  authorize("Admin", "Reception"),
  validate(createAppointmentSchema),
  createAppointment
);

router.patch(
  "/:id/status",
  authorize("Admin", "Reception"),
  validate(updateAppointmentStatusSchema),
  updateAppointmentStatus
);

export default router;