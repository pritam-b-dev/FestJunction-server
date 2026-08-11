import { Router } from "express";
import { bookingController } from "../services/booking/booking.controller";
import {
  createBookingSchema,
  updateStatusSchema,
} from "../services/booking/booking.validation";
import { validateRequest } from "../middlewares/validateRequest";
import { authenticate, authorize } from "../middlewares/auth";

const router = Router();

router.post(
  "/",
  authenticate,
  validateRequest(createBookingSchema),
  bookingController.createBooking,
);

router.get("/my", authenticate, bookingController.getMyBookings);

router.get(
  "/organizer",
  authenticate,
  authorize("ORGANIZER", "ADMIN"),
  bookingController.getBookingsForOrganizer,
);

router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  bookingController.getAllBookings,
);

router.patch(
  "/:id/status",
  authenticate,
  validateRequest(updateStatusSchema),
  bookingController.updateBookingStatus,
);

router.delete("/:id", authenticate, bookingController.softDeleteBooking);

export const bookingRoutes = router;
