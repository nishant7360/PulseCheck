import { env } from "../../config/env";
import prisma from "../../lib/prisma";

import AppError from "../../utils/AppError";
import {
  generateSecureToken,
  hashToken,
  getVerificationTokenExpiry,
} from "../../utils/token";
import { sendVerificationEmail } from "../email/email.service";

export const createEmailVerificationToken = async (
  userId: string,
): Promise<string> => {
  const token = generateSecureToken();
  const tokenHash = hashToken(token);
  const expiresAt = getVerificationTokenExpiry();

  await prisma.verificationToken.upsert({
    where: {
      userId_type: {
        userId,
        type: "EMAIL_VERIFICATION",
      },
    },

    create: {
      userId,
      tokenHash,
      type: "EMAIL_VERIFICATION",
      expiresAt,
    },

    update: {
      tokenHash,
      expiresAt,
      createdAt: new Date(),
    },
  });

  return token;
};

export const verifyUserEmail = async (token: string): Promise<void> => {
  const tokenHash = hashToken(token);

  await prisma.$transaction(async (tx) => {
    const verificationToken = await tx.verificationToken.findUnique({
      where: {
        tokenHash,
      },

      select: {
        id: true,
        userId: true,
        type: true,
        expiresAt: true,
      },
    });

    if (
      !verificationToken ||
      verificationToken.type !== "EMAIL_VERIFICATION" ||
      verificationToken.expiresAt <= new Date()
    ) {
      throw new AppError("Invalid or expired verification token", 400);
    }

    const consumed = await tx.verificationToken.deleteMany({
      where: {
        id: verificationToken.id,
        tokenHash,
        type: "EMAIL_VERIFICATION",
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (consumed.count !== 1) {
      throw new AppError("Invalid or expired verification token", 400);
    }

    await tx.user.update({
      where: {
        id: verificationToken.userId,
      },

      data: {
        isEmailVerified: true,
      },
    });
  });
};

export const resendUserVerificationEmail = async (
  userId: string,
): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },

    select: {
      id: true,
      email: true,
      isEmailVerified: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    throw new AppError("Account unavailable", 403);
  }

  if (user.isEmailVerified) {
    throw new AppError("Email is already verified", 409);
  }

  const token = generateSecureToken();
  const tokenHash = hashToken(token);
  const expiresAt = getVerificationTokenExpiry();

  const now = new Date();

  const cooldownThreshold = new Date(
    now.getTime() - env.EMAIL_VERIFICATION_RESEND_COOLDOWN * 1000,
  );

  await prisma.$transaction(async (tx) => {
    const created = await tx.verificationToken.createMany({
      data: [
        {
          userId,
          tokenHash,
          type: "EMAIL_VERIFICATION",
          expiresAt,
          createdAt: now,
        },
      ],

      skipDuplicates: true,
    });

    if (created.count === 1) {
      return;
    }

    const updated = await tx.verificationToken.updateMany({
      where: {
        userId,
        type: "EMAIL_VERIFICATION",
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

    if (updated.count !== 1) {
      throw new AppError(
        "Please wait before requesting another verification email",
        429,
      );
    }
  });

  await sendVerificationEmail(user.email, token);
};
