import { Router } from "express";
import { authController } from "../services/auth/auth.controller";
import { registerSchema, loginSchema } from "../services/auth/auth.validation";
import { validateRequest } from "../middlewares/validateRequest";
import { authenticate } from "../middlewares/auth";

const router = Router();

router.post(
  "/register",
  validateRequest(registerSchema),
  authController.register,
);
router.post("/login", validateRequest(loginSchema), authController.login);
router.get("/me", authenticate, authController.me);

export const authRoutes = router;
