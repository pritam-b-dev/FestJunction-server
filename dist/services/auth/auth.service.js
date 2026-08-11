"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const client_1 = require("@prisma/client");
const prisma_1 = require("../../lib/prisma");
const jwt_1 = require("../../lib/jwt");
const errorHandler_1 = require("../../middlewares/errorHandler");
const registerUser = async (payload) => {
    const existingUser = await prisma_1.prisma.user.findUnique({
        where: { email: payload.email },
    });
    if (existingUser) {
        throw new errorHandler_1.AppError(400, "User with this email already exists");
    }
    const hashedPassword = await bcrypt_1.default.hash(payload.password, 10);
    const newUser = await prisma_1.prisma.user.create({
        data: {
            name: payload.name,
            email: payload.email,
            password: hashedPassword,
            role: client_1.Role.ATTENDEE,
        },
    });
    const token = (0, jwt_1.signToken)({ id: newUser.id, role: newUser.role });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = newUser;
    return {
        user: userWithoutPassword,
        token,
    };
};
const loginUser = async (payload) => {
    const user = await prisma_1.prisma.user.findFirst({
        where: {
            email: payload.email,
            isDeleted: false,
        },
    });
    if (!user) {
        throw new errorHandler_1.AppError(401, "Invalid email or password");
    }
    const isPasswordMatched = await bcrypt_1.default.compare(payload.password, user.password);
    if (!isPasswordMatched) {
        throw new errorHandler_1.AppError(401, "Invalid email or password");
    }
    const token = (0, jwt_1.signToken)({ id: user.id, role: user.role });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user;
    return {
        user: userWithoutPassword,
        token,
    };
};
const getMe = async (userId) => {
    const user = await prisma_1.prisma.user.findFirst({
        where: {
            id: userId,
            isDeleted: false,
        },
    });
    if (!user) {
        throw new errorHandler_1.AppError(404, "User profile not found");
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
};
exports.authService = {
    registerUser,
    loginUser,
    getMe,
};
