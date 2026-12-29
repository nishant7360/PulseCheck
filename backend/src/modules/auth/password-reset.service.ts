import prisma from "../../lib/prisma";
import logger from "../../lib/logger";
import { env } from "../../config/env";

import AppError from "../../utils/AppError";

import {
  generateSecureToken,
  hashToken,
  getPasswordResetTokenExpiry,
} from "../../utils/token";

import { hashPassword } from "../../utils/password";

import {
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
} from "../email/email.service";

export const forgotUserPassword = async (email: string): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },

    select: {
      id: true,
      email: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return;
  }

  const token = generateSecureToken();
  const tokenHash = hashToken(token);
  const expiresAt = getPasswordResetTokenExpiry();

  const now = new Date();

  const cooldownThreshold = new Date(
    now.getTime() - env.PASSWORD_RESET_RESEND_COOLDOWN * 1000,
  );

  const tokenCreated = await prisma.$transaction(async (tx) => {
    const created = await tx.verificationToken.createMany({
      data: [
        {
          userId: user.id,
          tokenHash,
          type: "PASSWORD_RESET",
          expiresAt,
          createdAt: now,
        },
      ],

      skipDuplicates: true,
    });

    if (created.count === 1) {
      return true;
    }

    const updated = await tx.verificationToken.updateMany({
      where: {
        userId: user.id,
        type: "PASSWORD_RESET",
        createdAt: {
          lte: cooldownThreshold,
        },
      },

      data: {
        tokenHash,
        expiresAt,
        createdAt: now,
      },
    });

    return updated.count === 1;
  });

  if (!tokenCreated) {
    return;
  }

  try {
    await sendPasswordResetEmail(user.email, token);
  } catch {
    logger.error({ userId: user.id }, "Failed to send password reset email");
  }
};

export const resetUserPassword = async (
  token: string,
  password: string,
): Promise<void> => {
  const tokenHash = hashToken(token);

  const resetToken = await prisma.verificationToken.findUnique({
    where: {
      tokenHash,
    },

    select: {
      id: true,
      userId: true,
      type: true,
      expiresAt: true,

      user: {
        select: {
          email: true,
          isActive: true,
        },
      },
    },
  });

  if (
    !resetToken ||
    resetToken.type !== "PASSWORD_RESET" ||
    resetToken.expiresAt <= new Date() ||
    !resetToken.user.isActive
  ) {
    throw new AppError("Invalid or expired password reset token", 400);
  }

  const passwordHash = await hashPassword(password);

  await prisma.$transaction(async (tx) => {
    const now = new Date();

    const consumed = await tx.verificationToken.deleteMany({
      where: {
        id: resetToken.id,
        tokenHash,
        type: "PASSWORD_RESET",

        expiresAt: {
          gt: now,
        },
      },
    });

    if (consumed.count !== 1) {
      throw new AppError("Invalid or expired password reset token", 400);
    }

    const updated = await tx.user.updateMany({
      where: {
        id: resetToken.userId,
        isActive: true,
      },

      data: {
        passwordHash,
      },
    });

    if (updated.count !== 1) {
      throw new AppError("Invalid or expired password reset token", 400);
    }

    await tx.session.updateMany({
      where: {
        userId: resetToken.userId,
        revokedAt: null,
      },

      data: {
        revokedAt: now,
      },
    });
  });

  try {
    await sendPasswordChangedEmail(resetToken.user.email);
  } catch {
    logger.error(
      { userId: resetToken.userId },
      "Failed to send password change notification",
    );
  }
};
