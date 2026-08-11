"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewService = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../../lib/prisma");
const errorHandler_1 = require("../../middlewares/errorHandler");
const userSelectReviewer = {
    id: true,
    name: true,
    avatar: true,
};
const createReview = async (payload, userId) => {
    const completedBooking = await prisma_1.prisma.booking.findFirst({
        where: {
            userId,
            eventId: payload.eventId,
            status: client_1.BookingStatus.COMPLETED,
            isDeleted: false,
        },
    });
    if (!completedBooking) {
        throw new errorHandler_1.AppError(403, "You can only review events you've attended.");
    }
    try {
        const review = await prisma_1.prisma.review.create({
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
    }
    catch (error) {
        if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002") {
            throw new errorHandler_1.AppError(409, "You have already reviewed this event");
        }
        throw error;
    }
};
const getReviewsForEvent = async (eventId, page = 1, limit = 10) => {
    if (!eventId) {
        throw new errorHandler_1.AppError(400, "eventId query parameter is required");
    }
    const skip = (page - 1) * limit;
    const whereConditions = {
        eventId,
        isDeleted: false,
    };
    const [reviews, total, aggregate] = await Promise.all([
        prisma_1.prisma.review.findMany({
            where: whereConditions,
            include: {
                user: { select: userSelectReviewer },
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma_1.prisma.review.count({ where: whereConditions }),
        prisma_1.prisma.review.aggregate({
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
const updateReview = async (id, payload, userId) => {
    const review = await prisma_1.prisma.review.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!review) {
        throw new errorHandler_1.AppError(404, "Review not found");
    }
    if (review.userId !== userId) {
        throw new errorHandler_1.AppError(403, "Forbidden: You can only update your own review");
    }
    const updatedReview = await prisma_1.prisma.review.update({
        where: { id },
        data: payload,
        include: {
            user: { select: userSelectReviewer },
        },
    });
    return updatedReview;
};
const softDeleteReview = async (id, userId, role) => {
    const review = await prisma_1.prisma.review.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!review) {
        throw new errorHandler_1.AppError(404, "Review not found");
    }
    if (review.userId !== userId && role !== "ADMIN") {
        throw new errorHandler_1.AppError(403, "Forbidden: You do not have permission to delete this review");
    }
    const deletedReview = await prisma_1.prisma.review.update({
        where: { id },
        data: { isDeleted: true },
    });
    return deletedReview;
};
exports.reviewService = {
    createReview,
    getReviewsForEvent,
    updateReview,
    softDeleteReview,
};
