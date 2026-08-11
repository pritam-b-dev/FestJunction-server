import { z } from "zod";

export const createReviewSchema = z.object({
  body: z.object({
    eventId: z.string().min(1, "Event ID is required"),
    rating: z
      .number()
      .int("Rating must be an integer")
      .min(1, "Rating must be at least 1")
      .max(5, "Rating cannot exceed 5"),
    comment: z.string().optional(),
  }),
});

export const updateReviewSchema = z.object({
  body: z.object({
    rating: z
      .number()
      .int("Rating must be an integer")
      .min(1, "Rating must be at least 1")
      .max(5, "Rating cannot exceed 5")
      .optional(),
    comment: z.string().optional(),
  }),
});

export type TCreateReviewInput = z.infer<typeof createReviewSchema>["body"];
export type TUpdateReviewInput = z.infer<typeof updateReviewSchema>["body"];
