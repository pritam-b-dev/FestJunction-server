import { z } from "zod";

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["ATTENDEE", "ORGANIZER", "ADMIN"]),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Name must be at least 2 characters").optional(),
    phone: z.string().optional(),
    avatar: z.string().optional(),
  }),
});

export type TCreateUserInput = z.infer<typeof createUserSchema>["body"];
export type TUpdateUserInput = z.infer<typeof updateUserSchema>["body"];
