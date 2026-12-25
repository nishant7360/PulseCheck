import { Router } from "express";

import { getMe, login, refresh, register } from "./auth.controller";
import { loginSchema, registerSchema } from "./auth.schema";

import validate from "../../middlewares/validate.middleware";

import {
  loginRateLimiter,
  refreshRateLimiter,
  registerRateLimiter,
} from "../../middlewares/auth-rate-limit.middleware";
import { authenticate } from "../../middlewares/auth.middleware";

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

export default router;
