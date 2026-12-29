import { Router } from "express";

import {
  forgotPassword,
  getMe,
  getSessions,
  login,
  logout,
  logoutAll,
  refresh,
  register,
  resendVerificationEmail,
  resetPassword,
  revokeSession,
  verifyEmail,
} from "./auth.controller";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  revokeSessionSchema,
  verifyEmailSchema,
} from "./auth.schema";

import validate from "../../middlewares/validate.middleware";

import {
  forgotPasswordRateLimiter,
  loginRateLimiter,
  refreshRateLimiter,
  registerRateLimiter,
  resendVerificationRateLimiter,
  resetPasswordRateLimiter,
  verifyEmailRateLimiter,
} from "../../middlewares/auth-rate-limit.middleware";
import { authenticate } from "../../middlewares/auth.middleware";
import { requireActiveSession } from "../../middlewares/active-session.middleware";

const router = Router();

router.post(
  "/register",
  registerRateLimiter,
  validate(registerSchema),
  register,
);

router.post("/login", loginRateLimiter, validate(loginSchema), login);

router.get("/me", authenticate, getMe);
router.post("/refresh", refreshRateLimiter, refresh);

router.post("/logout", logout);
router.post("/logout-all", authenticate, requireActiveSession, logoutAll);

router.get("/sessions", authenticate, requireActiveSession, getSessions);
router.delete(
  "/sessions/:sessionId",
  authenticate,
  requireActiveSession,
  validate(revokeSessionSchema),
  revokeSession,
);

router.post(
  "/verify-email",
  verifyEmailRateLimiter,
  validate(verifyEmailSchema),
  verifyEmail,
);

router.post(
  "/resend-verification",
  resendVerificationRateLimiter,
  authenticate,
  requireActiveSession,
  resendVerificationEmail,
);

router.post(
  "/forgot-password",
  forgotPasswordRateLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
);

router.post(
  "/reset-password",
  resetPasswordRateLimiter,
  validate(resetPasswordSchema),
  resetPassword,
);

export default router;
