"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRoutes = void 0;
// src/routes/user.routes.ts
const express_1 = require("express");
const user_controller_1 = require("../services/user/user.controller");
const user_validation_1 = require("../services/user/user.validation");
const validateRequest_1 = require("../middlewares/validateRequest");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
router.post("/", auth_1.authenticate, (0, auth_1.authorize)("ADMIN"), (0, validateRequest_1.validateRequest)(user_validation_1.createUserSchema), user_controller_1.userController.createUser);
router.get("/", auth_1.authenticate, (0, auth_1.authorize)("ADMIN"), user_controller_1.userController.getAllUsers);
router.get("/:id", auth_1.authenticate, (0, auth_1.authorize)("ADMIN"), user_controller_1.userController.getUserById);
router.patch("/:id", auth_1.authenticate, (0, validateRequest_1.validateRequest)(user_validation_1.updateUserSchema), user_controller_1.userController.updateUser);
router.delete("/:id", auth_1.authenticate, (0, auth_1.authorize)("ADMIN"), user_controller_1.userController.softDeleteUser);
exports.userRoutes = router;
