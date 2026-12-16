import express from "express";
import {
  createBed,
  getBeds,
  updateBedStatus,
} from "../controllers/bedController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import validate from "../middleware/validate.js";

import {
  createBedSchema,
  updateBedStatusSchema,
} from "../validators/bedValidator.js";

const router = express.Router();

router.use(protect);
router.use(authorize("Admin", "Reception"));

router.get("/", getBeds);

router.post(
  "/",
  authorize("Admin"),
  validate(createBedSchema),
  createBed
);

router.patch(
  "/:id/status",
  validate(updateBedStatusSchema),
  updateBedStatus
);

export default router;