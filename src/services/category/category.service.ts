import { prisma } from "../../lib/prisma";
import { AppError } from "../../middlewares/errorHandler";
import {
  TCreateCategoryInput,
  TUpdateCategoryInput,
} from "./category.validation";

const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[\s\W_]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const createCategory = async (payload: TCreateCategoryInput) => {
  const slug = generateSlug(payload.name);

  const existingCategory = await prisma.category.findFirst({
    where: {
      OR: [{ name: payload.name }, { slug }],
    },
  });

  if (existingCategory) {
    throw new AppError(400, "Category with this name or slug already exists");
  }

  const category = await prisma.category.create({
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
  const categories = await prisma.category.findMany({
    where: { isDeleted: false },
    orderBy: { name: "asc" },
  });

  return categories;
};

const getCategoryById = async (id: string) => {
  const category = await prisma.category.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!category) {
    throw new AppError(404, "Category not found");
  }

  return category;
};

const updateCategory = async (id: string, payload: TUpdateCategoryInput) => {
  const category = await prisma.category.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!category) {
    throw new AppError(404, "Category not found");
  }

  const updateData: Record<string, any> = { ...payload };

  if (payload.name) {
    updateData.slug = generateSlug(payload.name);
  }

  const updatedCategory = await prisma.category.update({
    where: { id },
    data: updateData,
  });

  return updatedCategory;
};

const softDeleteCategory = async (id: string) => {
  const category = await prisma.category.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!category) {
    throw new AppError(404, "Category not found");
  }

  const deletedCategory = await prisma.category.update({
    where: { id },
    data: { isDeleted: true },
  });

  return deletedCategory;
};

export const categoryService = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  softDeleteCategory,
};
