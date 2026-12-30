import { Request } from "express";
import AppError from "./AppError";

export const getAuthUser = (req: Request) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
  return req.user;
};
