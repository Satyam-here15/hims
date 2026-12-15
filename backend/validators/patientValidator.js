
import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^\d{10}$/,
    "Enter a valid 10-digit phone number"
  );

const dateOfBirthSchema = z
  .string()
  .refine(
    (value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(value);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        date <= new Date()
      );
    },
    "Enter a valid date of birth that is not in the future"
  );

const emergencyContactSchema = z.object({
  name: z
    .string()
    .trim()
    .max(100),

  phone: phoneSchema.or(z.literal("")),

  relationship: z
    .string()
    .trim()
    .max(50),
});

// Common validation rules without defaults
const patientBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Patient name is required")
    .max(100),

  dateOfBirth: dateOfBirthSchema,

  gender: z.enum([
    "Male",
    "Female",
    "Other",
  ]),

  phone: phoneSchema,

  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .or(z.literal("")),

  bloodGroup: z.enum([
    "A+",
    "A-",
    "B+",
    "B-",
    "AB+",
    "AB-",
    "O+",
    "O-",
    "Unknown",
  ]),

  address: z
    .string()
    .trim()
    .max(500),

  emergencyContact: emergencyContactSchema,

  allergies: z
    .string()
    .trim()
    .max(1000),

  medicalHistory: z
    .string()
    .trim()
    .max(2000),
});

// Apply defaults only during patient registration
export const createPatientSchema =
  patientBaseSchema.extend({
    email:
      patientBaseSchema.shape.email.default(""),

    bloodGroup:
      patientBaseSchema.shape.bloodGroup.default(
        "Unknown"
      ),

    address:
      patientBaseSchema.shape.address.default(""),

    emergencyContact: emergencyContactSchema
      .extend({
        name:
          emergencyContactSchema.shape.name.default(""),

        phone:
          emergencyContactSchema.shape.phone.default(""),

        relationship:
          emergencyContactSchema.shape.relationship.default(""),
      })
      .optional(),

    allergies:
      patientBaseSchema.shape.allergies.default(""),

    medicalHistory:
      patientBaseSchema.shape.medicalHistory.default(""),
  });

// Update only explicitly provided fields
export const updatePatientSchema =
  patientBaseSchema
    .partial()
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one field must be provided"
    );
