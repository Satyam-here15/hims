import { z } from "zod";

const objectId = z.string().regex(
  /^[a-fA-F0-9]{24}$/,
  "Invalid resource ID"
);

export const createAdmissionSchema = z.object({
  patient: objectId,
  doctor: objectId,
  bed: objectId,
  reason: z.string().trim().min(2).max(1000),
});