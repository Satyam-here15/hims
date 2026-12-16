import express from "express";

import {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  getPatientHistory,
} from "../controllers/patientController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  authorize,
} from "../middleware/roleMiddleware.js";

import validate from "../middleware/validate.js";

import {
  createPatientSchema,
  updatePatientSchema,
} from "../validators/patientValidator.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(
    authorize("Admin", "Reception", "Doctor"),
    getPatients
  )
  .post(
    authorize("Admin", "Reception"),
    validate(createPatientSchema),
    createPatient
  );
router.get(
  "/:id/history",
  authorize("Admin", "Reception", "Doctor"),
  getPatientHistory
);
router
  .route("/:id")
  .get(
    authorize("Admin", "Reception", "Doctor"),
    getPatientById
  )
  .patch(
    authorize("Admin", "Reception"),
    validate(updatePatientSchema),
    updatePatient
  );

export default router;