import type { Response, CookieOptions } from "express";

import { env } from "../config/env";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
};

export const accessTokenCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: "/",
  maxAge: env.JWT_ACCESS_EXPIRES_IN * 1000,
};

export const refreshTokenCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: "/api/v1/auth",
  maxAge: env.REFRESH_TOKEN_EXPIRES_IN * 1000,
};

export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string,
  expiresAt?: Date,
): void => {
  const remainingSessionTime = expiresAt
    ? Math.max(0, expiresAt.getTime() - Date.now())
    : env.REFRESH_TOKEN_EXPIRES_IN * 1000;

  res.cookie("accessToken", accessToken, accessTokenCookieOptions);

  res.cookie("refreshToken", refreshToken, {
    ...refreshTokenCookieOptions,
    maxAge: remainingSessionTime,
  });
};

export const clearAuthCookies = (res: Response): void => {
  const { maxAge: accessMaxAge, ...accessOptions } = accessTokenCookieOptions;

  const { maxAge: refreshMaxAge, ...refreshOptions } =
    refreshTokenCookieOptions;

  res.clearCookie("accessToken", accessOptions);

  res.clearCookie("refreshToken", refreshOptions);
};
