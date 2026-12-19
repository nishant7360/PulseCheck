import type { ErrorRequestHandler } from "express";
import AppError from "../utils/AppError.js";
import { env } from "../config/env.js";
import { Prisma } from "../../generated/prisma/client.js";
import handlePrismaError from "../utils/errors/prisma.error";
import { ZodError } from "zod";
import handleZodError from "../utils/errors/zod.error.js";

const errorMiddleware: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    req.log.error({ err }, "Prisma request failed");

    err = handlePrismaError(err);
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    req.log.error({ err }, "Database initialization failed");

    err = new AppError("Database temporarily unavailable", 503);
  }

  if (err instanceof ZodError) {
    const errors = handleZodError(err);

    req.log.warn({ errors }, "Request validation failed");

    res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Validation failed",
      errors,
    });

    return;
  }

  if (
    err instanceof SyntaxError &&
    "type" in err &&
    err.type === "entity.parse.failed"
  ) {
    err = new AppError("Invalid JSON request body", 400);
  }

  if (
    err instanceof Error &&
    "type" in err &&
    err.type === "entity.too.large"
  ) {
    err = new AppError("Request body is too large", 413);
  }

  if (err instanceof AppError) {
    req.log.warn({ err, statusCode: err.statusCode }, err.message);

    res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message,
      ...(env.NODE_ENV === "development" && {
        stack: err.stack,
      }),
    });

    return;
  }

  req.log.error({ err }, "Unexpected application error");

  res.status(500).json({
    success: false,
    statusCode: 500,
    message: "Internal server error",
    ...(env.NODE_ENV === "development" && {
      error: err.message,
      stack: err.stack,
    }),
  });
};

export default errorMiddleware;
