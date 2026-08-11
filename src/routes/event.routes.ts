import { Router } from "express";
import { eventController } from "../services/event/event.controller";
import {
  createEventSchema,
  updateEventSchema,
} from "../services/event/event.validation";
import { validateRequest } from "../middlewares/validateRequest";
import { authenticate, authorize } from "../middlewares/auth";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("ORGANIZER", "ADMIN"),
  validateRequest(createEventSchema),
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);

/* 
  EXPLANATION: Route order requirement
  The static route `/my` must be declared BEFORE the dynamic route `/:slug`. 
  Otherwise, Express route matching would treat the string "my" as a dynamic `:slug` parameter 
  and execute `getEventBySlug("my")` instead of hitting `getMyEvents`.
*/
router.get(
  "/my",
  authenticate,
  authorize("ORGANIZER", "ADMIN"),
  eventController.getMyEvents,
);

router.get("/:slug", eventController.getEventBySlug);

router.patch(
  "/:id",
  authenticate,
  validateRequest(updateEventSchema),
  eventController.updateEvent,
);

router.delete("/:id", authenticate, eventController.softDeleteEvent);

export const eventRoutes = router;
