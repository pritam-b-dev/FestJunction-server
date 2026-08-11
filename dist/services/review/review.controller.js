"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewController = void 0;
const catchAsync_1 = require("../../lib/catchAsync");
const sendResponse_1 = require("../../lib/sendResponse");
const review_service_1 = require("./review.service");
const createReview = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user.id;
    const result = await review_service_1.reviewService.createReview(req.body, userId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 201,
        success: true,
        message: "Review submitted successfully",
        data: result,
    });
});
const getReviewsForEvent = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const eventId = req.query.eventId;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await review_service_1.reviewService.getReviewsForEvent(eventId, page, limit);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Reviews retrieved successfully",
        data: result.data,
        meta: result.meta,
    });
});
const updateReview = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const userId = req.user.id;
    const result = await review_service_1.reviewService.updateReview(id, req.body, userId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Review updated successfully",
        data: result,
    });
});
const softDeleteReview = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const userId = req.user.id;
    const role = req.user.role;
    const result = await review_service_1.reviewService.softDeleteReview(id, userId, role);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Review soft-deleted successfully",
        data: result,
    });
});
exports.reviewController = {
    createReview,
    getReviewsForEvent,
    updateReview,
    softDeleteReview,
};
