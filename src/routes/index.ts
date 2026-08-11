import { Router } from "express";
import { authRoutes } from "./auth.routes";
import { userRoutes } from "./user.routes";
import { categoryRoutes } from "./category.routes";
import { eventRoutes } from "./event.routes";
import { bookingRoutes } from "./booking.routes";
import { reviewRoutes } from "./review.routes";

const router = Router();

const moduleRoutes = [
  { path: "/auth", route: authRoutes },
  { path: "/users", route: userRoutes },
  { path: "/categories", route: categoryRoutes },
  { path: "/events", route: eventRoutes },
  { path: "/bookings", route: bookingRoutes },
  { path: "/reviews", route: reviewRoutes },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
