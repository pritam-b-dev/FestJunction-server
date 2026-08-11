import { Request, Response } from "express";
import { catchAsync } from "../../lib/catchAsync";
import { sendResponse } from "../../lib/sendResponse";
import { bookingService } from "./booking.service";

const createBooking = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await bookingService.createBooking(req.body, userId);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Booking created successfully",
    data: result,
  });
});

const getMyBookings = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await bookingService.getMyBookings(userId, page, limit);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "My bookings retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const getBookingsForOrganizer = catchAsync(
  async (req: Request, res: Response) => {
    const organizerId = req.user!.id;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await bookingService.getBookingsForOrganizer(
      organizerId,
      page,
      limit,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Organizer bookings retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  },
);

const getAllBookings = catchAsync(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await bookingService.getAllBookings(page, limit);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "All bookings retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const updateBookingStatus = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user!.id;
  const role = req.user!.role;

  const result = await bookingService.updateBookingStatus(
    id,
    req.body,
    userId,
    role,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking status updated successfully",
    data: result,
  });
});

const softDeleteBooking = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user!.id;
  const role = req.user!.role;

  const result = await bookingService.softDeleteBooking(id, userId, role);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking soft-deleted successfully",
    data: result,
  });
});

export const bookingController = {
  createBooking,
  getMyBookings,
  getBookingsForOrganizer,
  getAllBookings,
  updateBookingStatus,
  softDeleteBooking,
};
