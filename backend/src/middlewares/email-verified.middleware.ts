import type { RequestHandler } from "express";

import prisma from "../lib/prisma";
import AppError from "../utils/AppError";

export const requireVerifiedEmail: RequestHandler = async (req, res, next) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const { id } = req.user;

  const user = await prisma.user.findUnique({
    where: {
      id,
    },

    select: {
      isEmailVerified: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    throw new AppError("Account unavailable", 403);
  }

  if (!user.isEmailVerified) {
    throw new AppError("Please verify your email address", 403);
  }

  next();
};
