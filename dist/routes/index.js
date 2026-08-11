"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = require("./auth.routes");
const user_routes_1 = require("./user.routes");
const category_routes_1 = require("./category.routes");
const event_routes_1 = require("./event.routes");
const booking_routes_1 = require("./booking.routes");
const review_routes_1 = require("./review.routes");
const router = (0, express_1.Router)();
const moduleRoutes = [
    { path: "/auth", route: auth_routes_1.authRoutes },
    { path: "/users", route: user_routes_1.userRoutes },
    { path: "/categories", route: category_routes_1.categoryRoutes },
    { path: "/events", route: event_routes_1.eventRoutes },
    { path: "/bookings", route: booking_routes_1.bookingRoutes },
    { path: "/reviews", route: review_routes_1.reviewRoutes },
];
moduleRoutes.forEach((route) => router.use(route.path, route.route));
exports.default = router;
