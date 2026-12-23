import prisma from "../../lib/prisma";
import AppError from "../../utils/AppError";
import { hashPassword } from "../../utils/password";
import type { RegisterUserInput } from "./auth.types";

export const registerUser = async (data: RegisterUserInput) => {
  const { name, email, password } = data;

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isEmailVerified: true,
      createdAt: true,
    },
  });

  return user;
};
