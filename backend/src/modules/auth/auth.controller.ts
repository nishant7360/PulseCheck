import type { Request } from "express";
import type { RegisterInput } from "./auth.schema";

import { getCurrentUser, loginUser, registerUser } from "./auth.service";
import ApiResponse from "../../utils/ApiResponse";

import type { Response } from "express";
import { setAuthCookies } from "../../utils/cookie";
import AppError from "../../utils/AppError";

export type ValidatedResponse<T> = Response<unknown, { validated: T }>;

export const register = async (
  req: Request,
  res: ValidatedResponse<RegisterInput>,
) => {
  const { name, email, password } = res.locals.validated.body;

  const user = await registerUser({
    name,
    email,
    password,
  });

  res
    .status(201)
    .json(new ApiResponse(201, user, "User registered successfully"));
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = res.locals.validated.body;

  const metadata = {
    userAgent: req.get("user-agent") ?? null,
    ipAddress: req.ip ?? null,
  };

  const { user, accessToken, refreshToken } = await loginUser(
    { email, password },
    metadata,
  );

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json(new ApiResponse(200, user, "Login successful"));
};

export const getMe = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const user = await getCurrentUser(req.user.id);

  res.status(200).json(new ApiResponse(200, user, "User fetched successfully"));
};
