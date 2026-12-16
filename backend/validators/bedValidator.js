import { z } from "zod";

export const createBedSchema = z.object({
  wardName: z.string().trim().min(1).max(100),
  roomNumber: z.string().trim().min(1).max(30),
  bedNumber: z.string().trim().min(1).max(30),
  type: z.string().trim().min(1).max(50),
});

export const updateBedStatusSchema = z.object({
  status: z.enum([
    "Available",
    "Cleaning",
    "Maintenance",
  ]),
});