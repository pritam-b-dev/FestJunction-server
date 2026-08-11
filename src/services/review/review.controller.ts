import { Request, Response } from "express";
import { catchAsync } from "../../lib/catchAsync";
import { sendResponse } from "../../lib/sendResponse";
import { reviewService } from "./review.service";

const createReview = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await reviewService.createReview(req.body, userId);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Review submitted successfully",
    data: result,
  });
});

const getReviewsForEvent = catchAsync(async (req: Request, res: Response) => {
  const eventId = req.query.eventId as string;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await reviewService.getReviewsForEvent(eventId, page, limit);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Reviews retrieved successfully",
    data: result.data,
    meta: result.meta as any,
  });
});

const updateReview = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user!.id;

  const result = await reviewService.updateReview(id, req.body, userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Review updated successfully",
    data: result,
  });
});

const softDeleteReview = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user!.id;
  const role = req.user!.role;

  const result = await reviewService.softDeleteReview(id, userId, role);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Review soft-deleted successfully",
    data: result,
  });
});

export const reviewController = {
  createReview,
  getReviewsForEvent,
  updateReview,
  softDeleteReview,
};
