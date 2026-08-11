"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_1 = require("../../lib/prisma");
const errorHandler_1 = require("../../middlewares/errorHandler");
const userSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    phone: true,
    avatar: true,
    isDeleted: true,
    createdAt: true,
    updatedAt: true,
};
const createUser = async (payload) => {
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
            role: payload.role,
        },
        select: userSelect,
    });
    return newUser;
};
const getAllUsers = async (page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
        prisma_1.prisma.user.findMany({
            where: { isDeleted: false },
            select: userSelect,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma_1.prisma.user.count({
            where: { isDeleted: false },
        }),
    ]);
    return {
        data: users,
        meta: {
            page,
            limit,
            total,
        },
    };
};
const getUserById = async (id) => {
    const user = await prisma_1.prisma.user.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        select: userSelect,
    });
    if (!user) {
        throw new errorHandler_1.AppError(404, "User not found");
    }
    return user;
};
const updateUser = async (id, payload, requesterId, requesterRole) => {
    if (requesterId !== id && requesterRole !== "ADMIN") {
        throw new errorHandler_1.AppError(403, "Forbidden: You can only update your own account");
    }
    const user = await prisma_1.prisma.user.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!user) {
        throw new errorHandler_1.AppError(404, "User not found");
    }
    const updatedUser = await prisma_1.prisma.user.update({
        where: { id },
        data: {
            ...(payload.name && { name: payload.name }),
            ...(payload.phone !== undefined && { phone: payload.phone }),
            ...(payload.avatar !== undefined && { avatar: payload.avatar }),
        },
        select: userSelect,
    });
    return updatedUser;
};
const softDeleteUser = async (id) => {
    const user = await prisma_1.prisma.user.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!user) {
        throw new errorHandler_1.AppError(404, "User not found");
    }
    const deletedUser = await prisma_1.prisma.user.update({
        where: { id },
        data: { isDeleted: true },
        select: userSelect,
    });
    return deletedUser;
};
exports.userService = {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    softDeleteUser,
};
