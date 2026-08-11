"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingService = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../../lib/prisma");
const errorHandler_1 = require("../../middlewares/errorHandler");
const createBooking = async (payload, userId) => {
    const event = await prisma_1.prisma.event.findFirst({
        where: {
            id: payload.eventId,
            isDeleted: false,
            status: client_1.EventStatus.PUBLISHED,
        },
    });
    if (!event) {
        throw new errorHandler_1.AppError(404, "Event not found or unavailable for booking");
    }
    const bookingAggregate = await prisma_1.prisma.booking.aggregate({
        where: {
            eventId: payload.eventId,
            status: client_1.BookingStatus.CONFIRMED,
            isDeleted: false,
        },
        _sum: {
            seats: true,
        },
    });
    const alreadyBooked = bookingAggregate._sum.seats || 0;
    if (alreadyBooked + payload.seats > event.capacity) {
        throw new errorHandler_1.AppError(400, "Not enough seats available.");
    }
    const totalPrice = event.price * payload.seats;
    const newBooking = await prisma_1.prisma.booking.create({
        data: {
            userId,
            eventId: payload.eventId,
            seats: payload.seats,
            totalPrice,
            status: client_1.BookingStatus.PENDING,
        },
        include: {
            event: {
                select: {
                    id: true,
                    title: true,
                    slug: true,
                    startDate: true,
                },
            },
        },
    });
    return newBooking;
};
const getMyBookings = async (userId, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [bookings, total] = await Promise.all([
        prisma_1.prisma.booking.findMany({
            where: {
                userId,
                isDeleted: false,
            },
            include: {
                event: {
                    select: {
                        id: true,
                        title: true,
                        slug: true,
                        startDate: true,
                        images: true,
                    },
                },
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma_1.prisma.booking.count({
            where: {
                userId,
                isDeleted: false,
            },
        }),
    ]);
    const eventIds = Array.from(new Set(bookings.map((booking) => booking.eventId)));
    const userReviews = eventIds.length > 0
        ? await prisma_1.prisma.review.findMany({
            where: {
                userId,
                eventId: { in: eventIds },
                isDeleted: false,
            },
            select: { eventId: true },
        })
        : [];
    const reviewedEventIdsSet = new Set(userReviews.map((review) => review.eventId));
    const formattedBookings = bookings.map((booking) => ({
        ...booking,
        hasReview: reviewedEventIdsSet.has(booking.eventId),
    }));
    return {
        data: formattedBookings,
        meta: {
            page,
            limit,
            total,
        },
    };
};
const getBookingsForOrganizer = async (organizerId, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [bookings, total] = await Promise.all([
        prisma_1.prisma.booking.findMany({
            where: {
                event: {
                    organizerId,
                },
                isDeleted: false,
            },
            include: {
                user: { select: { id: true, name: true, email: true, phone: true } },
                event: {
                    select: { id: true, title: true, slug: true, startDate: true },
                },
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma_1.prisma.booking.count({
            where: {
                event: {
                    organizerId,
                },
                isDeleted: false,
            },
        }),
    ]);
    return {
        data: bookings,
        meta: {
            page,
            limit,
            total,
        },
    };
};
const getAllBookings = async (page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [bookings, total] = await Promise.all([
        prisma_1.prisma.booking.findMany({
            where: { isDeleted: false },
            include: {
                user: { select: { id: true, name: true, email: true } },
                event: { select: { id: true, title: true, slug: true } },
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma_1.prisma.booking.count({ where: { isDeleted: false } }),
    ]);
    return {
        data: bookings,
        meta: {
            page,
            limit,
            total,
        },
    };
};
/*
  VALID STATUS TRANSITIONS:
  1. Organizer (of event) or Admin:
     - PENDING -> CONFIRMED
     - CONFIRMED -> COMPLETED
     - PENDING -> CANCELLED
     - CONFIRMED -> CANCELLED
  2. Booking Owner (Attendee):
     - PENDING -> CANCELLED
     - CONFIRMED -> CANCELLED
  Any other transition or role violation throws 400 "Invalid status transition."
*/
const updateBookingStatus = async (id, payload, userId, role) => {
    const booking = await prisma_1.prisma.booking.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        include: {
            event: true,
        },
    });
    if (!booking) {
        throw new errorHandler_1.AppError(404, "Booking not found");
    }
    const isOrganizerOrAdmin = booking.event.organizerId === userId || role === "ADMIN";
    const isBookingOwner = booking.userId === userId;
    if (!isOrganizerOrAdmin && !isBookingOwner) {
        throw new errorHandler_1.AppError(403, "Forbidden: You do not have permission to update this booking");
    }
    const currentStatus = booking.status;
    const newStatus = payload.status;
    let isValidTransition = false;
    if (isOrganizerOrAdmin) {
        if (currentStatus === client_1.BookingStatus.PENDING &&
            (newStatus === client_1.BookingStatus.CONFIRMED ||
                newStatus === client_1.BookingStatus.CANCELLED)) {
            isValidTransition = true;
        }
        else if (currentStatus === client_1.BookingStatus.CONFIRMED &&
            (newStatus === client_1.BookingStatus.COMPLETED ||
                newStatus === client_1.BookingStatus.CANCELLED)) {
            isValidTransition = true;
        }
    }
    else if (isBookingOwner) {
        if ((currentStatus === client_1.BookingStatus.PENDING ||
            currentStatus === client_1.BookingStatus.CONFIRMED) &&
            newStatus === client_1.BookingStatus.CANCELLED) {
            isValidTransition = true;
        }
    }
    if (!isValidTransition) {
        throw new errorHandler_1.AppError(400, "Invalid status transition.");
    }
    const updatedBooking = await prisma_1.prisma.booking.update({
        where: { id },
        data: { status: newStatus },
    });
    return updatedBooking;
};
const softDeleteBooking = async (id, userId, role) => {
    const booking = await prisma_1.prisma.booking.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        include: {
            event: true,
        },
    });
    if (!booking) {
        throw new errorHandler_1.AppError(404, "Booking not found");
    }
    const isOrganizerOrAdmin = booking.event.organizerId === userId || role === "ADMIN";
    const isBookingOwner = booking.userId === userId;
    if (!isOrganizerOrAdmin && !isBookingOwner) {
        throw new errorHandler_1.AppError(403, "Forbidden: You do not have permission to delete this booking");
    }
    const deletedBooking = await prisma_1.prisma.booking.update({
        where: { id },
        data: { isDeleted: true },
    });
    return deletedBooking;
};
exports.bookingService = {
    createBooking,
    getMyBookings,
    getBookingsForOrganizer,
    getAllBookings,
    updateBookingStatus,
    softDeleteBooking,
};
