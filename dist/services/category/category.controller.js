"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryController = void 0;
const catchAsync_1 = require("../../lib/catchAsync");
const sendResponse_1 = require("../../lib/sendResponse");
const category_service_1 = require("./category.service");
const createCategory = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await category_service_1.categoryService.createCategory(req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 201,
        success: true,
        message: "Category created successfully",
        data: result,
    });
});
const getAllCategories = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await category_service_1.categoryService.getAllCategories();
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Categories retrieved successfully",
        data: result,
    });
});
const getCategoryById = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const result = await category_service_1.categoryService.getCategoryById(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Category retrieved successfully",
        data: result,
    });
});
const updateCategory = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const result = await category_service_1.categoryService.updateCategory(id, req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Category updated successfully",
        data: result,
    });
});
const softDeleteCategory = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const result = await category_service_1.categoryService.softDeleteCategory(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Category soft-deleted successfully",
        data: result,
    });
});
exports.categoryController = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    softDeleteCategory,
};
