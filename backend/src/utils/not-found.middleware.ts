import type { RequestHandler } from "express";
import AppError from "../utils/AppError.js";

const notFoundMiddleware: RequestHandler = (req, res, next) => {
  next(new AppError(`Route ${req.method} ${req.path} not found`, 404));
};

export default notFoundMiddleware;
