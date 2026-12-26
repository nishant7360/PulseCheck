import { Router } from "express";

import {
  getMe,
  getSessions,
  login,
  logout,
  logoutAll,
  refresh,
  register,
  revokeSession,
} from "./auth.controller";
import {
  loginSchema,
  registerSchema,
  revokeSessionSchema,
} from "./auth.schema";

import validate from "../../middlewares/validate.middleware";

import {
  loginRateLimiter,
  refreshRateLimiter,
  registerRateLimiter,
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

export default router;
