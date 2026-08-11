import bcrypt from "bcrypt";
import { Role, User } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { signToken } from "../../lib/jwt";
import { AppError } from "../../middlewares/errorHandler";
import { TRegisterInput, TLoginInput } from "./auth.validation";

export type TUserWithoutPassword = Omit<User, "password">;

export type TAuthResult = {
  user: TUserWithoutPassword;
  token: string;
};

const registerUser = async (payload: TRegisterInput): Promise<TAuthResult> => {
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
      role: Role.ATTENDEE,
    },
  });

  const token = signToken({ id: newUser.id, role: newUser.role });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...userWithoutPassword } = newUser;

  return {
    user: userWithoutPassword,
    token,
  };
};

const loginUser = async (payload: TLoginInput): Promise<TAuthResult> => {
  const user = await prisma.user.findFirst({
    where: {
      email: payload.email,
      isDeleted: false,
    },
  });

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = signToken({ id: user.id, role: user.role });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    token,
  };
};

const getMe = async (userId: string): Promise<TUserWithoutPassword> => {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      isDeleted: false,
    },
  });

  if (!user) {
    throw new AppError(404, "User profile not found");
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...userWithoutPassword } = user;

  return userWithoutPassword;
};

export const authService = {
  registerUser,
  loginUser,
  getMe,
};
