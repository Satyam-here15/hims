import express from "express";

import {
  createAdmission,
  getAdmissions,
} from "../controllers/admissionController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import validate from "../middleware/validate.js";

import {
  createAdmissionSchema,
} from "../validators/admissionValidator.js";

const router = express.Router();

router.use(protect);

router.get(
  "/",
  authorize("Admin", "Reception", "Doctor"),
  getAdmissions
);

router.post(
  "/",
  authorize("Admin", "Reception"),
  validate(createAdmissionSchema),
  createAdmission
);

export default router;