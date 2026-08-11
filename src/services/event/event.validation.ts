import { z } from "zod";

export const createEventSchema = z.object({
  body: z.object({
    title: z.string().min(2, "Title must be at least 2 characters"),
    description: z.string().min(5, "Description must be at least 5 characters"),
    images: z
      .array(z.string().url("Invalid image URL format"))
      .min(1, "At least one image URL is required"),
    location: z.string().min(2, "Location is required"),
    price: z.number().nonnegative("Price must be a non-negative number"),
    capacity: z.number().int().positive("Capacity must be a positive integer"),
    startDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: "Invalid start date format",
    }),
    endDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "Invalid end date format",
      })
      .optional(),
    categoryId: z.string().min(1, "Category ID is required"),
  }),
});

export const updateEventSchema = z.object({
  body: z.object({
    title: z.string().min(2, "Title must be at least 2 characters").optional(),
    description: z
      .string()
      .min(5, "Description must be at least 5 characters")
      .optional(),
    images: z.array(z.string().url("Invalid image URL format")).optional(),
    location: z.string().min(2, "Location is required").optional(),
    price: z
      .number()
      .nonnegative("Price must be a non-negative number")
      .optional(),
    capacity: z
      .number()
      .int()
      .positive("Capacity must be a positive integer")
      .optional(),
    startDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "Invalid start date format",
      })
      .optional(),
    endDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "Invalid end date format",
      })
      .optional(),
    categoryId: z.string().min(1, "Category ID is required").optional(),
    status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]).optional(),
  }),
});

export type TCreateEventInput = z.infer<typeof createEventSchema>["body"];
export type TUpdateEventInput = z.infer<typeof updateEventSchema>["body"];
