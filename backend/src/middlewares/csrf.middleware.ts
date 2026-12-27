import type { RequestHandler } from "express";

import { env } from "../config/env";
import AppError from "../utils/AppError";

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

const trustedOrigins = new Set([new URL(env.CLIENT_URL).origin]);

export const csrfProtection: RequestHandler = (req, res, next) => {
  if (safeMethods.has(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  const referer = req.get("referer");

  let requestOrigin: string;

  if (origin !== undefined) {
    requestOrigin = origin;
  } else if (referer) {
    try {
      requestOrigin = new URL(referer).origin;
    } catch {
      return next(new AppError("Invalid request origin", 403));
    }
  } else {
    return next(new AppError("Request origin is missing", 403));
  }

  if (!trustedOrigins.has(requestOrigin)) {
    return next(new AppError("Untrusted request origin", 403));
  }

  next();
};
