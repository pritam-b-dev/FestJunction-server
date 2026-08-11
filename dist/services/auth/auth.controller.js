"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const catchAsync_1 = require("../../lib/catchAsync");
const sendResponse_1 = require("../../lib/sendResponse");
const auth_service_1 = require("./auth.service");
const register = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await auth_service_1.authService.registerUser(req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 201,
        success: true,
        message: "User registered successfully",
        data: result,
    });
});
const login = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await auth_service_1.authService.loginUser(req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "User logged in successfully",
        data: result,
    });
});
const me = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user.id;
    const result = await auth_service_1.authService.getMe(userId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "User profile retrieved successfully",
        data: result,
    });
});
exports.authController = {
    register,
    login,
    me,
};
