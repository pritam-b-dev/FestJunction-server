"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventRoutes = void 0;
const express_1 = require("express");
const event_controller_1 = require("../services/event/event.controller");
const event_validation_1 = require("../services/event/event.validation");
const validateRequest_1 = require("../middlewares/validateRequest");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
router.post("/", auth_1.authenticate, (0, auth_1.authorize)("ORGANIZER", "ADMIN"), (0, validateRequest_1.validateRequest)(event_validation_1.createEventSchema), event_controller_1.eventController.createEvent);
router.get("/", event_controller_1.eventController.getAllEvents);
/*
  EXPLANATION: Route order requirement
  The static route `/my` must be declared BEFORE the dynamic route `/:slug`.
  Otherwise, Express route matching would treat the string "my" as a dynamic `:slug` parameter
  and execute `getEventBySlug("my")` instead of hitting `getMyEvents`.
*/
router.get("/my", auth_1.authenticate, (0, auth_1.authorize)("ORGANIZER", "ADMIN"), event_controller_1.eventController.getMyEvents);
router.get("/:slug", event_controller_1.eventController.getEventBySlug);
router.patch("/:id", auth_1.authenticate, (0, validateRequest_1.validateRequest)(event_validation_1.updateEventSchema), event_controller_1.eventController.updateEvent);
router.delete("/:id", auth_1.authenticate, event_controller_1.eventController.softDeleteEvent);
exports.eventRoutes = router;
