import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, "Enter a valid 10-digit phone number");

const dateOfBirthSchema = z
  .string()
  .refine((value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const date = new Date(value);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value &&
      date <= new Date()
    );
  }, "Enter a valid date of birth that is not in the future");

export const createPatientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Patient name is required")
    .max(100),

  dateOfBirth: dateOfBirthSchema,

  gender: z.enum(["Male", "Female", "Other"]),

  phone: phoneSchema,

  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .or(z.literal(""))
    .optional()
    .default(""),

  bloodGroup: z
    .enum([
      "A+", "A-", "B+", "B-",
      "AB+", "AB-", "O+", "O-", "Unknown",
    ])
    .default("Unknown"),

  address: z.string().trim().max(500).default(""),

  emergencyContact: z
    .object({
      name: z.string().trim().max(100).default(""),

      phone: phoneSchema
        .or(z.literal(""))
        .default(""),

      relationship: z
        .string()
        .trim()
        .max(50)
        .default(""),
    })
    .optional(),

  allergies: z.string().trim().max(1000).default(""),

  medicalHistory: z
    .string()
    .trim()
    .max(2000)
    .default(""),
});

export const updatePatientSchema =
  createPatientSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );