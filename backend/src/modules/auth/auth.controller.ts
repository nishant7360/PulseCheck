import type { Request } from "express";
import type {
  ForgotPasswordInput,
  RegisterInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from "./auth.schema";

import {
  getCurrentUser,
  getUserSessions,
  loginUser,
  logoutAllUserSessions,
  logoutUser,
  refreshUserSession,
  registerUser,
  revokeUserSession,
} from "./auth.service";
import ApiResponse from "../../utils/ApiResponse";

import type { Response } from "express";
import { clearAuthCookies, setAuthCookies } from "../../utils/cookie";
import AppError from "../../utils/AppError";
import {
  resendUserVerificationEmail,
  verifyUserEmail,
} from "./email-verification.service";
import {
  forgotUserPassword,
  resetUserPassword,
} from "./password-reset.service";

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

export const refresh = async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;

  if (typeof refreshToken !== "string" || !refreshToken) {
    throw new AppError("Refresh token is missing", 401);
  }
  if (!/^[a-f0-9]{64}$/.test(refreshToken)) {
    throw new AppError("Invalid refresh token", 401);
  }

  const result = await refreshUserSession(refreshToken);

  setAuthCookies(
    res,
    result.accessToken,
    result.refreshToken,
    result.expiresAt,
  );

  res
    .status(200)
    .json(new ApiResponse(200, null, "Tokens refreshed successfully"));
};

export const logout = async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;

  if (typeof refreshToken === "string" && /^[a-f0-9]{64}$/.test(refreshToken)) {
    await logoutUser(refreshToken);
  }

  clearAuthCookies(res);

  res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
};

export const logoutAll = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
  const id = req.user?.id;

  const revokedSessions = await logoutAllUserSessions(id);

  clearAuthCookies(res);

  res
    .status(200)
    .json(
      new ApiResponse(200, { revokedSessions }, "Logged out from all devices"),
    );
};

export const getSessions = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const { id, sessionId } = req.user;

  const sessions = await getUserSessions(id, sessionId);

  res
    .status(200)
    .json(new ApiResponse(200, sessions, "Sessions fetched successfully"));
};

export const revokeSession = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const { id, sessionId: currentSessionId } = req.user;
  const { sessionId } = res.locals.validated.params;

  await revokeUserSession(id, sessionId);

  if (sessionId === currentSessionId) {
    clearAuthCookies(res);
  }

  res
    .status(200)
    .json(new ApiResponse(200, null, "Session revoked successfully"));
};

export const verifyEmail = async (
  req: Request,
  res: ValidatedResponse<VerifyEmailInput>,
) => {
  const { token } = res.locals.validated.body;

  await verifyUserEmail(token);

  res
    .status(200)
    .json(new ApiResponse(200, null, "Email verified successfully"));
};

export const resendVerificationEmail = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const { id } = req.user;

  await resendUserVerificationEmail(id);

  res
    .status(200)
    .json(new ApiResponse(200, null, "Verification email sent successfully"));
};

export const forgotPassword = async (
  req: Request,
  res: ValidatedResponse<ForgotPasswordInput>,
) => {
  const { email } = res.locals.validated.body;

  await forgotUserPassword(email);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "If an eligible account exists, a password reset email will be sent.",
      ),
    );
};

export const resetPassword = async (
  req: Request,
  res: ValidatedResponse<ResetPasswordInput>,
) => {
  const { token, password } = res.locals.validated.body;

  await resetUserPassword(token, password);

  clearAuthCookies(res);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "Password reset successfully. Please log in again.",
      ),
    );
};
