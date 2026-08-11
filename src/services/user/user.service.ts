import bcrypt from "bcrypt";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../middlewares/errorHandler";
import { TCreateUserInput, TUpdateUserInput } from "./user.validation";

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

const createUser = async (payload: TCreateUserInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (existingUser) {
    throw new AppError(400, "User with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const newUser = await prisma.user.create({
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

const getAllUsers = async (page: number = 1, limit: number = 10) => {
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where: { isDeleted: false },
      select: userSelect,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({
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

const getUserById = async (id: string) => {
  const user = await prisma.user.findFirst({
    where: {
      id,
      isDeleted: false,
    },
    select: userSelect,
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return user;
};

const updateUser = async (
  id: string,
  payload: TUpdateUserInput,
  requesterId: string,
  requesterRole: string,
) => {
  if (requesterId !== id && requesterRole !== "ADMIN") {
    throw new AppError(403, "Forbidden: You can only update your own account");
  }

  const user = await prisma.user.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  const updatedUser = await prisma.user.update({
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

const softDeleteUser = async (id: string) => {
  const user = await prisma.user.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  const deletedUser = await prisma.user.update({
    where: { id },
    data: { isDeleted: true },
    select: userSelect,
  });

  return deletedUser;
};

export const userService = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  softDeleteUser,
};
