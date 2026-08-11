import { Router } from "express";
import { reviewController } from "../services/review/review.controller";
import {
  createReviewSchema,
  updateReviewSchema,
} from "../services/review/review.validation";
import { validateRequest } from "../middlewares/validateRequest";
import { authenticate } from "../middlewares/auth";

const router = Router();

router.post(
  "/",
  authenticate,
  validateRequest(createReviewSchema),
  reviewController.createReview,
);

router.get("/", reviewController.getReviewsForEvent);

router.patch(
  "/:id",
  authenticate,
  validateRequest(updateReviewSchema),
  reviewController.updateReview,
);

router.delete("/:id", authenticate, reviewController.softDeleteReview);

export const reviewRoutes = router;
