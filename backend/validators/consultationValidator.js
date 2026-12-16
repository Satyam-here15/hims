import { z } from "zod";

const prescriptionSchema = z.object({
  medicine: z.string().trim().min(1).max(150),
  dosage: z.string().trim().min(1).max(100),
  frequency: z.string().trim().min(1).max(100),
  duration: z.string().trim().min(1).max(100),
});

export const createConsultationSchema = z.object({
  appointment: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Invalid appointment ID"),

  symptoms: z.string().trim().min(2).max(2000),

  diagnosis: z.string().trim().min(2).max(2000),

  notes: z.string().trim().max(3000).default(""),

  advice: z.string().trim().max(2000).default(""),

  prescription: z
    .array(prescriptionSchema)
    .max(30)
    .default([]),
});