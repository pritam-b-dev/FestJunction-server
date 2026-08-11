import { BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../middlewares/errorHandler";
import { TCreateReviewInput, TUpdateReviewInput } from "./review.validation";

const userSelectReviewer = {
  id: true,
  name: true,
  avatar: true,
};

const createReview = async (payload: TCreateReviewInput, userId: string) => {
  const completedBooking = await prisma.booking.findFirst({
    where: {
      userId,
      eventId: payload.eventId,
      status: BookingStatus.COMPLETED,
      isDeleted: false,
    },
  });

  if (!completedBooking) {
    throw new AppError(403, "You can only review events you've attended.");
  }

  try {
    const review = await prisma.review.create({
      data: {
        userId,
        eventId: payload.eventId,
        rating: payload.rating,
        comment: payload.comment,
      },
      include: {
        user: { select: userSelectReviewer },
      },
    });

    return review;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "You have already reviewed this event");
    }
    throw error;
  }
};

const getReviewsForEvent = async (
  eventId: string,
  page: number = 1,
  limit: number = 10,
) => {
  if (!eventId) {
    throw new AppError(400, "eventId query parameter is required");
  }

  const skip = (page - 1) * limit;

  const whereConditions = {
    eventId,
    isDeleted: false,
  };

  const [reviews, total, aggregate] = await Promise.all([
    prisma.review.findMany({
      where: whereConditions,
      include: {
        user: { select: userSelectReviewer },
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.count({ where: whereConditions }),
    prisma.review.aggregate({
      where: whereConditions,
      _avg: { rating: true },
    }),
  ]);

  const averageRating = aggregate._avg.rating
    ? Number(aggregate._avg.rating.toFixed(1))
    : 0;

  return {
    data: reviews,
    meta: {
      page,
      limit,
      total,
      averageRating,
    },
  };
};

const updateReview = async (
  id: string,
  payload: TUpdateReviewInput,
  userId: string,
) => {
  const review = await prisma.review.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!review) {
    throw new AppError(404, "Review not found");
  }

  if (review.userId !== userId) {
    throw new AppError(403, "Forbidden: You can only update your own review");
  }

  const updatedReview = await prisma.review.update({
    where: { id },
    data: payload,
    include: {
      user: { select: userSelectReviewer },
    },
  });

  return updatedReview;
};

const softDeleteReview = async (id: string, userId: string, role: string) => {
  const review = await prisma.review.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!review) {
    throw new AppError(404, "Review not found");
  }

  if (review.userId !== userId && role !== "ADMIN") {
    throw new AppError(
      403,
      "Forbidden: You do not have permission to delete this review",
    );
  }

  const deletedReview = await prisma.review.update({
    where: { id },
    data: { isDeleted: true },
  });

  return deletedReview;
};

export const reviewService = {
  createReview,
  getReviewsForEvent,
  updateReview,
  softDeleteReview,
};
