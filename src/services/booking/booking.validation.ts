import { z } from "zod";

export const createBookingSchema = z.object({
  body: z.object({
    eventId: z.string().min(1, "Event ID is required"),
    seats: z
      .number()
      .int()
      .positive("Seats must be a positive integer")
      .default(1),
  }),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]),
  }),
});

export type TCreateBookingInput = z.infer<typeof createBookingSchema>["body"];
export type TUpdateStatusInput = z.infer<typeof updateStatusSchema>["body"];
