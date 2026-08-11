import { z } from "zod";

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    description: z.string().optional(),
    coverImage: z.string().url("Invalid cover image URL format").optional(),
  }),
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2, "Name must be at least 2 characters").optional(),
    description: z.string().optional(),
    coverImage: z.string().url("Invalid cover image URL format").optional(),
  }),
});

export type TCreateCategoryInput = z.infer<typeof createCategorySchema>["body"];
export type TUpdateCategoryInput = z.infer<typeof updateCategorySchema>["body"];
