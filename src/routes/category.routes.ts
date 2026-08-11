// src/routes/category.routes.ts
import { Router } from "express";
import { categoryController } from "../services/category/category.controller";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../services/category/category.validation";
import { validateRequest } from "../middlewares/validateRequest";
import { authenticate, authorize } from "../middlewares/auth";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validateRequest(createCategorySchema),
  categoryController.createCategory,
);

router.get("/", categoryController.getAllCategories);

router.get("/:id", categoryController.getCategoryById);

router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validateRequest(updateCategorySchema),
  categoryController.updateCategory,
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  categoryController.softDeleteCategory,
);

export const categoryRoutes = router;
