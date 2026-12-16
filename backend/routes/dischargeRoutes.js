import express from "express";

import {
  getDischargeCandidates,
  createDischarge,
  getDischarges,
} from "../controllers/dischargeController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import validate from "../middleware/validate.js";

import {
  createDischargeSchema,
} from "../validators/dischargeValidator.js";

const router = express.Router();

router.use(protect);
router.use(authorize("Admin", "Reception"));

router.get("/candidates", getDischargeCandidates);

router.get("/", getDischarges);

router.post(
  "/",
  validate(createDischargeSchema),
  createDischarge
);

export default router;