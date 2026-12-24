import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

import { ZodError } from "zod";

import AppError from "../utils/AppError";
import { verifyAccessToken } from "../utils/jwt";

const { TokenExpiredError, JsonWebTokenError } = jwt;

export const authenticate: RequestHandler = (req, res, next) => {
  const token = req.cookies?.accessToken;

  if (typeof token !== "string" || !token) {
    return next(new AppError("Access token is missing", 401));
  }

  try {
    const decoded = verifyAccessToken(token);

    req.user = {
      id: decoded.sub,
      sessionId: decoded.sid,
      role: decoded.role,
    };
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      return next(new AppError("Access token has expired", 401));
    }

    if (error instanceof JsonWebTokenError || error instanceof ZodError) {
      return next(new AppError("Invalid access token", 401));
    }

    return next(error);
  }

  next();
};
