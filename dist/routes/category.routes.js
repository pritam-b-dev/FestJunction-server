"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryRoutes = void 0;
// src/routes/category.routes.ts
const express_1 = require("express");
const category_controller_1 = require("../services/category/category.controller");
const category_validation_1 = require("../services/category/category.validation");
const validateRequest_1 = require("../middlewares/validateRequest");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
router.post("/", auth_1.authenticate, (0, auth_1.authorize)("ADMIN"), (0, validateRequest_1.validateRequest)(category_validation_1.createCategorySchema), category_controller_1.categoryController.createCategory);
router.get("/", category_controller_1.categoryController.getAllCategories);
router.get("/:id", category_controller_1.categoryController.getCategoryById);
router.patch("/:id", auth_1.authenticate, (0, auth_1.authorize)("ADMIN"), (0, validateRequest_1.validateRequest)(category_validation_1.updateCategorySchema), category_controller_1.categoryController.updateCategory);
router.delete("/:id", auth_1.authenticate, (0, auth_1.authorize)("ADMIN"), category_controller_1.categoryController.softDeleteCategory);
exports.categoryRoutes = router;
