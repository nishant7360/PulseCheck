import type { ErrorRequestHandler } from "express";
import AppError from "../utils/AppError.js";
import { env } from "../config/env.js";

const errorMiddleware: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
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
