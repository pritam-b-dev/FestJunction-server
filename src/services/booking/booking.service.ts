import { BookingStatus, EventStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../middlewares/errorHandler";
import { TCreateBookingInput, TUpdateStatusInput } from "./booking.validation";

const createBooking = async (payload: TCreateBookingInput, userId: string) => {
  const event = await prisma.event.findFirst({
    where: {
      id: payload.eventId,
      isDeleted: false,
      status: EventStatus.PUBLISHED,
    },
  });

  if (!event) {
    throw new AppError(404, "Event not found or unavailable for booking");
  }

  const bookingAggregate = await prisma.booking.aggregate({
    where: {
      eventId: payload.eventId,
      status: BookingStatus.CONFIRMED,
      isDeleted: false,
    },
    _sum: {
      seats: true,
    },
  });

  const alreadyBooked = bookingAggregate._sum.seats || 0;

  if (alreadyBooked + payload.seats > event.capacity) {
    throw new AppError(400, "Not enough seats available.");
  }

  const totalPrice = event.price * payload.seats;

  const newBooking = await prisma.booking.create({
    data: {
      userId,
      eventId: payload.eventId,
      seats: payload.seats,
      totalPrice,
      status: BookingStatus.PENDING,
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

const getMyBookings = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
) => {
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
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
    prisma.booking.count({
      where: {
        userId,
        isDeleted: false,
      },
    }),
  ]);

  const eventIds = Array.from(
    new Set(bookings.map((booking) => booking.eventId)),
  );

  const userReviews =
    eventIds.length > 0
      ? await prisma.review.findMany({
          where: {
            userId,
            eventId: { in: eventIds },
            isDeleted: false,
          },
          select: { eventId: true },
        })
      : [];

  const reviewedEventIdsSet = new Set(
    userReviews.map((review) => review.eventId),
  );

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

const getBookingsForOrganizer = async (
  organizerId: string,
  page: number = 1,
  limit: number = 10,
) => {
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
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
    prisma.booking.count({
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

const getAllBookings = async (page: number = 1, limit: number = 10) => {
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where: { isDeleted: false },
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: { select: { id: true, title: true, slug: true } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.booking.count({ where: { isDeleted: false } }),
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
const updateBookingStatus = async (
  id: string,
  payload: TUpdateStatusInput,
  userId: string,
  role: string,
) => {
  const booking = await prisma.booking.findFirst({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      event: true,
    },
  });

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  const isOrganizerOrAdmin =
    booking.event.organizerId === userId || role === "ADMIN";
  const isBookingOwner = booking.userId === userId;

  if (!isOrganizerOrAdmin && !isBookingOwner) {
    throw new AppError(
      403,
      "Forbidden: You do not have permission to update this booking",
    );
  }

  const currentStatus = booking.status;
  const newStatus = payload.status as BookingStatus;
  let isValidTransition = false;

  if (isOrganizerOrAdmin) {
    if (
      currentStatus === BookingStatus.PENDING &&
      (newStatus === BookingStatus.CONFIRMED ||
        newStatus === BookingStatus.CANCELLED)
    ) {
      isValidTransition = true;
    } else if (
      currentStatus === BookingStatus.CONFIRMED &&
      (newStatus === BookingStatus.COMPLETED ||
        newStatus === BookingStatus.CANCELLED)
    ) {
      isValidTransition = true;
    }
  } else if (isBookingOwner) {
    if (
      (currentStatus === BookingStatus.PENDING ||
        currentStatus === BookingStatus.CONFIRMED) &&
      newStatus === BookingStatus.CANCELLED
    ) {
      isValidTransition = true;
    }
  }

  if (!isValidTransition) {
    throw new AppError(400, "Invalid status transition.");
  }

  const updatedBooking = await prisma.booking.update({
    where: { id },
    data: { status: newStatus },
  });

  return updatedBooking;
};

const softDeleteBooking = async (id: string, userId: string, role: string) => {
  const booking = await prisma.booking.findFirst({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      event: true,
    },
  });

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  const isOrganizerOrAdmin =
    booking.event.organizerId === userId || role === "ADMIN";
  const isBookingOwner = booking.userId === userId;

  if (!isOrganizerOrAdmin && !isBookingOwner) {
    throw new AppError(
      403,
      "Forbidden: You do not have permission to delete this booking",
    );
  }

  const deletedBooking = await prisma.booking.update({
    where: { id },
    data: { isDeleted: true },
  });

  return deletedBooking;
};

export const bookingService = {
  createBooking,
  getMyBookings,
  getBookingsForOrganizer,
  getAllBookings,
  updateBookingStatus,
  softDeleteBooking,
};
