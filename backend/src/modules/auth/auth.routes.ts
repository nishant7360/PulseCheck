import { Router } from "express";

import { register } from "./auth.controller";
import { registerSchema } from "./auth.schema";

import validate from "../../middlewares/validate.middleware";

import { registerRateLimiter } from "../../middlewares/auth-rate-limit.middleware";

const router = Router();

router.post(
  "/register",
  registerRateLimiter,
  validate(registerSchema),
  register,
);

export default router;
