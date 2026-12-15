import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

const dateSchema = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}, "Enter a valid date");

const timeSchema = z
  .string()
  .regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "Invalid time slot"
  );

export const createAppointmentSchema = z.object({
  patient: objectIdSchema,
  doctor: objectIdSchema,
  date: dateSchema,
  startTime: timeSchema,
  reason: z.string().trim().min(2).max(500),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum([
    "Confirmed",
    "Checked-in",
    "Cancelled",
  ]),
});

export const appointmentSlotsSchema = z.object({
  doctor: objectIdSchema,
  date: dateSchema,
});