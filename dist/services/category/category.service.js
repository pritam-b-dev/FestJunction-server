"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryService = void 0;
const prisma_1 = require("../../lib/prisma");
const errorHandler_1 = require("../../middlewares/errorHandler");
const generateSlug = (name) => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[\s\W_]+/g, "-")
        .replace(/^-+|-+$/g, "");
};
const createCategory = async (payload) => {
    const slug = generateSlug(payload.name);
    const existingCategory = await prisma_1.prisma.category.findFirst({
        where: {
            OR: [{ name: payload.name }, { slug }],
        },
    });
    if (existingCategory) {
        throw new errorHandler_1.AppError(400, "Category with this name or slug already exists");
    }
    const category = await prisma_1.prisma.category.create({
        data: {
            name: payload.name,
            slug,
            description: payload.description,
            coverImage: payload.coverImage,
        },
    });
    return category;
};
const getAllCategories = async () => {
    const categories = await prisma_1.prisma.category.findMany({
        where: { isDeleted: false },
        orderBy: { name: "asc" },
    });
    return categories;
};
const getCategoryById = async (id) => {
    const category = await prisma_1.prisma.category.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!category) {
        throw new errorHandler_1.AppError(404, "Category not found");
    }
    return category;
};
const updateCategory = async (id, payload) => {
    const category = await prisma_1.prisma.category.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!category) {
        throw new errorHandler_1.AppError(404, "Category not found");
    }
    const updateData = { ...payload };
    if (payload.name) {
        updateData.slug = generateSlug(payload.name);
    }
    const updatedCategory = await prisma_1.prisma.category.update({
        where: { id },
        data: updateData,
    });
    return updatedCategory;
};
const softDeleteCategory = async (id) => {
    const category = await prisma_1.prisma.category.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!category) {
        throw new errorHandler_1.AppError(404, "Category not found");
    }
    const deletedCategory = await prisma_1.prisma.category.update({
        where: { id },
        data: { isDeleted: true },
    });
    return deletedCategory;
};
exports.categoryService = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    softDeleteCategory,
};
