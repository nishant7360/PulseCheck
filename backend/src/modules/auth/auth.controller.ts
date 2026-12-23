import type { Request } from "express";
import type { RegisterInput } from "./auth.schema";

import { registerUser } from "./auth.service";
import ApiResponse from "../../utils/ApiResponse";

import type { Response } from "express";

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
