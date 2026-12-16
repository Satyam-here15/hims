import express from "express";

import {
  getBillableAdmissions,
  createBill,
  getBills,
  getBillById,
  addBillItem,
  updateDiscount,
  recordPayment,
} from "../controllers/billingController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import validate from "../middleware/validate.js";

import {
  createBillSchema,
  addBillItemSchema,
  updateDiscountSchema,
  createPaymentSchema,
} from "../validators/billingValidator.js";

const router = express.Router();

router.use(protect);
router.use(authorize("Admin", "Billing"));

router.get("/admissions", getBillableAdmissions);

router.get("/", getBills);

router.post(
  "/",
  validate(createBillSchema),
  createBill
);

router.get("/:id", getBillById);

router.post(
  "/:id/items",
  validate(addBillItemSchema),
  addBillItem
);

router.patch(
  "/:id/discount",
  validate(updateDiscountSchema),
  updateDiscount
);

router.post(
  "/:id/payments",
  validate(createPaymentSchema),
  recordPayment
);

export default router;