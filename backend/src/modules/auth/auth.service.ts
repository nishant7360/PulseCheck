import prisma from "../../lib/prisma";
import AppError from "../../utils/AppError";
import { generateAccessToken } from "../../utils/jwt";
import {
  dummyPasswordHash,
  hashPassword,
  verifyPassword,
} from "../../utils/password";
import {
  generateRefreshToken,
  getRefreshTokenExpiry,
  hashToken,
} from "../../utils/token";
import type {
  LoginUserInput,
  RegisterUserInput,
  SessionMetadata,
} from "./auth.types";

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

export const loginUser = async (
  data: LoginUserInput,
  metadata: SessionMetadata,
) => {
  const { email, password } = data;

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      role: true,
      isActive: true,
      isEmailVerified: true,
    },
  });

  const passwordHash = user?.passwordHash ?? (await dummyPasswordHash);

  const isPasswordValid = await verifyPassword(password, passwordHash);

  if (!user || !isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account is deactivated", 403);
  }

  const refreshToken = generateRefreshToken();

  const refreshTokenHash = hashToken(refreshToken);

  const expiresAt = getRefreshTokenExpiry();

  const [session] = await prisma.$transaction([
    prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash,
        expiresAt,
        userAgent: metadata.userAgent,
        ipAddress: metadata.ipAddress,
      },
      select: {
        id: true,
      },
    }),

    prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
      },
      select: {
        id: true,
      },
    }),
  ]);

  const accessToken = generateAccessToken({
    sub: user.id,
    sid: session.id,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
    accessToken,
    refreshToken,
  };
};

export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      isEmailVerified: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account is deactivated", 403);
  }

  return user;
};
