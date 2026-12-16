import { z } from "zod";

export const createDischargeSchema = z.object({
  admission: z.string().regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid admission ID"
  ),

  diagnosis: z.string().trim().min(2).max(2000),

  summary: z.string().trim().min(2).max(3000),

  advice: z.string().trim().min(2).max(2000),

  followUp: z.string().trim().min(2).max(1000),
});