import { z } from "zod";

const objectId = z.string().regex(
  /^[a-fA-F0-9]{24}$/,
  "Invalid resource ID"
);

const money = z.number()
  .int()
  .min(0)
  .max(100000000);

export const createBillSchema = z.object({
  admission: objectId,
});

export const addBillItemSchema = z.object({
  category: z.enum([
    "Consultation",
    "Room/Bed",
    "Procedure",
    "Lab",
    "Pharmacy",
    "Other",
  ]),
  description: z.string().trim().min(2).max(200),
  quantity: z.number().int().min(1).max(1000),
  unitPrice: money,
});

export const updateDiscountSchema = z.object({
  discount: money,
});

export const createPaymentSchema = z.object({
  amount: money.refine(
    (value) => value > 0,
    "Payment must be greater than zero"
  ),
  mode: z.enum([
    "Cash",
    "Card",
    "UPI",
    "Bank Transfer",
  ]),
  reference: z.string().trim().max(100).default(""),
});