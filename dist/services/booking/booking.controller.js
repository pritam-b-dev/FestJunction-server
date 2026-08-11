"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingController = void 0;
const catchAsync_1 = require("../../lib/catchAsync");
const sendResponse_1 = require("../../lib/sendResponse");
const booking_service_1 = require("./booking.service");
const createBooking = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user.id;
    const result = await booking_service_1.bookingService.createBooking(req.body, userId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 201,
        success: true,
        message: "Booking created successfully",
        data: result,
    });
});
const getMyBookings = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user.id;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await booking_service_1.bookingService.getMyBookings(userId, page, limit);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "My bookings retrieved successfully",
        data: result.data,
        meta: result.meta,
    });
});
const getBookingsForOrganizer = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const organizerId = req.user.id;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await booking_service_1.bookingService.getBookingsForOrganizer(organizerId, page, limit);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Organizer bookings retrieved successfully",
        data: result.data,
        meta: result.meta,
    });
});
const getAllBookings = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await booking_service_1.bookingService.getAllBookings(page, limit);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "All bookings retrieved successfully",
        data: result.data,
        meta: result.meta,
    });
});
const updateBookingStatus = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const userId = req.user.id;
    const role = req.user.role;
    const result = await booking_service_1.bookingService.updateBookingStatus(id, req.body, userId, role);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Booking status updated successfully",
        data: result,
    });
});
const softDeleteBooking = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const userId = req.user.id;
    const role = req.user.role;
    const result = await booking_service_1.bookingService.softDeleteBooking(id, userId, role);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Booking soft-deleted successfully",
        data: result,
    });
});
exports.bookingController = {
    createBooking,
    getMyBookings,
    getBookingsForOrganizer,
    getAllBookings,
    updateBookingStatus,
    softDeleteBooking,
};
