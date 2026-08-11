"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateStatusSchema = exports.createBookingSchema = void 0;
const zod_1 = require("zod");
exports.createBookingSchema = zod_1.z.object({
    body: zod_1.z.object({
        eventId: zod_1.z.string().min(1, "Event ID is required"),
        seats: zod_1.z
            .number()
            .int()
            .positive("Seats must be a positive integer")
            .default(1),
    }),
});
exports.updateStatusSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]),
    }),
});
