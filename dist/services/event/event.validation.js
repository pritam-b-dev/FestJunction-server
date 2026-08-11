"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateEventSchema = exports.createEventSchema = void 0;
const zod_1 = require("zod");
exports.createEventSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(2, "Title must be at least 2 characters"),
        description: zod_1.z.string().min(5, "Description must be at least 5 characters"),
        images: zod_1.z
            .array(zod_1.z.string().url("Invalid image URL format"))
            .min(1, "At least one image URL is required"),
        location: zod_1.z.string().min(2, "Location is required"),
        price: zod_1.z.number().nonnegative("Price must be a non-negative number"),
        capacity: zod_1.z.number().int().positive("Capacity must be a positive integer"),
        startDate: zod_1.z.string().refine((val) => !isNaN(Date.parse(val)), {
            message: "Invalid start date format",
        }),
        endDate: zod_1.z
            .string()
            .refine((val) => !isNaN(Date.parse(val)), {
            message: "Invalid end date format",
        })
            .optional(),
        categoryId: zod_1.z.string().min(1, "Category ID is required"),
    }),
});
exports.updateEventSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(2, "Title must be at least 2 characters").optional(),
        description: zod_1.z
            .string()
            .min(5, "Description must be at least 5 characters")
            .optional(),
        images: zod_1.z.array(zod_1.z.string().url("Invalid image URL format")).optional(),
        location: zod_1.z.string().min(2, "Location is required").optional(),
        price: zod_1.z
            .number()
            .nonnegative("Price must be a non-negative number")
            .optional(),
        capacity: zod_1.z
            .number()
            .int()
            .positive("Capacity must be a positive integer")
            .optional(),
        startDate: zod_1.z
            .string()
            .refine((val) => !isNaN(Date.parse(val)), {
            message: "Invalid start date format",
        })
            .optional(),
        endDate: zod_1.z
            .string()
            .refine((val) => !isNaN(Date.parse(val)), {
            message: "Invalid end date format",
        })
            .optional(),
        categoryId: zod_1.z.string().min(1, "Category ID is required").optional(),
        status: zod_1.z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]).optional(),
    }),
});
