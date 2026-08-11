"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userController = void 0;
const catchAsync_1 = require("../../lib/catchAsync");
const sendResponse_1 = require("../../lib/sendResponse");
const user_service_1 = require("./user.service");
const createUser = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await user_service_1.userService.createUser(req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 201,
        success: true,
        message: "User created successfully",
        data: result,
    });
});
const getAllUsers = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await user_service_1.userService.getAllUsers(page, limit);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Users retrieved successfully",
        data: result.data,
        meta: result.meta,
    });
});
const getUserById = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const result = await user_service_1.userService.getUserById(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "User retrieved successfully",
        data: result,
    });
});
const updateUser = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const requesterId = req.user.id;
    const requesterRole = req.user.role;
    const result = await user_service_1.userService.updateUser(id, req.body, requesterId, requesterRole);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "User updated successfully",
        data: result,
    });
});
const softDeleteUser = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const result = await user_service_1.userService.softDeleteUser(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "User soft-deleted successfully",
        data: result,
    });
});
exports.userController = {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    softDeleteUser,
};
