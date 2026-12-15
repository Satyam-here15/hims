
import { z } from "zod";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const timeSchema = z
  .string()
  .regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "Time must be in HH:mm format"
  );

const objectIdSchema = z
  .string()
  .regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid user ID"
  );

const availabilitySchema = z
  .object({
    day: z.enum(days),
    startTime: timeSchema,
    endTime: timeSchema,
  })
  .refine(
    (schedule) =>
      schedule.startTime < schedule.endTime,
    {
      message: "End time must be after start time",
      path: ["endTime"],
    }
  );

const weeklyAvailabilitySchema = z
  .array(availabilitySchema)
  .max(7, "Maximum seven working days are allowed")
  .refine(
    (schedule) => {
      const selectedDays = schedule.map(
        (item) => item.day
      );

      return (
        new Set(selectedDays).size ===
        selectedDays.length
      );
    },
    {
      message: "Duplicate working days are not allowed",
    }
  );

// Base schema without default values
const doctorBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Doctor name is required")
    .max(100),

  department: z
    .string()
    .trim()
    .min(2, "Department is required")
    .max(100),

  specialization: z
    .string()
    .trim()
    .min(2, "Specialization is required")
    .max(100),

  qualification: z
    .string()
    .trim()
    .min(2, "Qualification is required")
    .max(150),

  experience: z
    .number()
    .int("Experience must be a whole number")
    .min(0, "Experience cannot be negative")
    .max(70),

  phone: z
    .string()
    .trim()
    .regex(
      /^\d{10}$/,
      "Enter a valid 10-digit phone number"
    ),

  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .or(z.literal("")),

  consultationFee: z
    .number()
    .min(0, "Consultation fee cannot be negative")
    .max(1000000)
    .refine(
      (value) =>
        Math.abs(
          value * 100 - Math.round(value * 100)
        ) < 0.000001,
      "Consultation fee can have at most two decimal places"
    ),

  consultationDuration: z
    .number()
    .refine(
      (value) =>
        [10, 15, 20, 30, 45, 60].includes(value),
      "Invalid consultation duration"
    ),

  availability: weeklyAvailabilitySchema,

  user: objectIdSchema.optional(),

  active: z.boolean(),
});

// Create schema: apply defaults only during registration
export const createDoctorSchema =
  doctorBaseSchema.extend({
    email: doctorBaseSchema.shape.email.default(""),

    consultationDuration:
      doctorBaseSchema.shape.consultationDuration.default(30),

    availability:
      doctorBaseSchema.shape.availability.default([]),

    active:
      doctorBaseSchema.shape.active.default(true),
  });

// Update schema: optional fields without defaults
export const updateDoctorSchema =
  doctorBaseSchema
    .partial()
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one field must be provided"
    );
