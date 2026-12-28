import logger from "../../lib/logger";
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
import { sendVerificationEmail } from "../email/email.service";
import type {
  LoginUserInput,
  RegisterUserInput,
  SessionMetadata,
} from "./auth.types";
import { createEmailVerificationToken } from "./email-verification.service";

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

  try {
    const token = await createEmailVerificationToken(user.id);

    await sendVerificationEmail(user.email, token);
  } catch {
    logger.error(
      { userId: user.id },
      "Failed to send registration verification email",
    );
  }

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

export const refreshUserSession = async (refreshToken: string) => {
  const oldTokenHash = hashToken(refreshToken);

  const session = await prisma.session.findUnique({
    where: {
      refreshTokenHash: oldTokenHash,
    },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (!session) {
    await detectRefreshTokenReuse(oldTokenHash);

    throw new AppError("Invalid refresh token", 401);
  }

  if (session.revokedAt !== null) {
    throw new AppError("Session has been revoked", 401);
  }

  if (session.expiresAt <= new Date()) {
    throw new AppError("Session has expired", 401);
  }

  if (!session.user.isActive) {
    throw new AppError("Your account is deactivated", 403);
  }

  const newRefreshToken = generateRefreshToken();

  const newTokenHash = hashToken(newRefreshToken);

  const rotated = await prisma.$transaction(async (tx) => {
    const now = new Date();

    const result = await tx.session.updateMany({
      where: {
        id: session.id,
        refreshTokenHash: oldTokenHash,
        revokedAt: null,
        expiresAt: {
          gt: now,
        },
        user: {
          isActive: true,
        },
      },
      data: {
        refreshTokenHash: newTokenHash,
        lastUsedAt: now,
      },
    });

    if (result.count !== 1) {
      return false;
    }

    await tx.refreshTokenHistory.create({
      data: {
        sessionId: session.id,
        tokenHash: oldTokenHash,
        consumedAt: now,
      },
    });

    return true;
  });

  if (!rotated) {
    await detectRefreshTokenReuse(oldTokenHash);

    throw new AppError("Invalid refresh token", 401);
  }

  const accessToken = generateAccessToken({
    sub: session.userId,
    sid: session.id,
    role: session.user.role,
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
    expiresAt: session.expiresAt,
  };
};

const detectRefreshTokenReuse = async (tokenHash: string): Promise<boolean> => {
  const consumedToken = await prisma.refreshTokenHistory.findUnique({
    where: {
      tokenHash,
    },
    select: {
      sessionId: true,
    },
  });

  if (!consumedToken) {
    return false;
  }

  const result = await prisma.session.updateMany({
    where: {
      id: consumedToken.sessionId,
      revokedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    data: {
      revokedAt: new Date(),
    },
  });

  if (result.count > 0) {
    logger.warn(
      {
        sessionId: consumedToken.sessionId,
      },
      "Refresh token reuse detected. Session revoked.",
    );
  }

  return true;
};

export const logoutUser = async (refreshToken: string): Promise<void> => {
  const refreshTokenHash = hashToken(refreshToken);

  await prisma.session.updateMany({
    where: {
      refreshTokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};

export const logoutAllUserSessions = async (
  userId: string,
): Promise<number> => {
  const result = await prisma.session.updateMany({
    where: {
      userId,
      revokedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    data: {
      revokedAt: new Date(),
    },
  });

  return result.count;
};

export const getUserSessions = async (
  userId: string,
  currentSessionId: string,
) => {
  const sessions = await prisma.session.findMany({
    where: {
      userId,
      revokedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    select: {
      id: true,
      userAgent: true,
      ipAddress: true,
      createdAt: true,
      lastUsedAt: true,
      expiresAt: true,
    },
    orderBy: {
      lastUsedAt: "desc",
    },
  });

  return sessions.map((session) => ({
    ...session,
    isCurrentSession: session.id === currentSessionId,
  }));
};

export const revokeUserSession = async (
  userId: string,
  sessionId: string,
): Promise<void> => {
  const result = await prisma.session.updateMany({
    where: {
      id: sessionId,
      userId,
      revokedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    data: {
      revokedAt: new Date(),
    },
  });

  if (result.count === 0) {
    throw new AppError("Active session not found", 404);
  }
};
