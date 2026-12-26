import type { RequestHandler } from "express";

import prisma from "../lib/prisma";
import AppError from "../utils/AppError";

export const requireActiveSession: RequestHandler = async (req, res, next) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
  const { id, sessionId } = req.user;

  const session = await prisma.session.findFirst({
    where: {
      id: sessionId,
      userId: id,
      revokedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    select: {
      user: {
        select: {
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (!session) {
    throw new AppError("Session is no longer active", 401);
  }

  if (!session.user.isActive) {
    throw new AppError("Your account is deactivated", 403);
  }

  req.user = {
    id,
    sessionId,
    role: session.user.role,
  };

  next();
};
