import express from "express";

import {
  createConsultation,
  getConsultations,
} from "../controllers/consultationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import validate from "../middleware/validate.js";

import {
  createConsultationSchema,
} from "../validators/consultationValidator.js";

const router = express.Router();

router.use(protect);
router.use(authorize("Admin", "Doctor"));

router.get("/", getConsultations);

router.post(
  "/",
  validate(createConsultationSchema),
  createConsultation
);

export default router;