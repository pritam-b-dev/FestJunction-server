// src/routes/user.routes.ts
import { Router } from "express";
import { userController } from "../services/user/user.controller";
import {
  createUserSchema,
  updateUserSchema,
} from "../services/user/user.validation";
import { validateRequest } from "../middlewares/validateRequest";
import { authenticate, authorize } from "../middlewares/auth";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validateRequest(createUserSchema),
  userController.createUser,
);

router.get("/", authenticate, authorize("ADMIN"), userController.getAllUsers);

router.get(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  userController.getUserById,
);

router.patch(
  "/:id",
  authenticate,
  validateRequest(updateUserSchema),
  userController.updateUser,
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  userController.softDeleteUser,
);

export const userRoutes = router;
