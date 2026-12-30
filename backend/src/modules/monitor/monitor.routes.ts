import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware";

import { requireActiveSession } from "../../middlewares/active-session.middleware";

import { requireVerifiedEmail } from "../../middlewares/email-verified.middleware";

import { requirePermissions } from "../../middlewares/permission.middleware";

import { Permission } from "../../config/permissions";

import validate from "../../middlewares/validate.middleware";

import {
  createMonitorSchema,
  getMonitorSchema,
  listMonitorsSchema,
} from "./monitor.schema";

import { createMonitor, getMonitor, getMonitors } from "./monitor.controller";

const router = Router();

router.post(
  "/",
  authenticate,
  requireActiveSession,
  requireVerifiedEmail,
  requirePermissions(Permission.MONITOR_CREATE),
  validate(createMonitorSchema),
  createMonitor,
);

router.get(
  "/",
  authenticate,
  requireActiveSession,
  requireVerifiedEmail,
  requirePermissions(Permission.MONITOR_READ),
  validate(listMonitorsSchema),
  getMonitors,
);

router.get(
  "/:monitorId",
  authenticate,
  requireActiveSession,
  requireVerifiedEmail,
  requirePermissions(Permission.MONITOR_READ),
  validate(getMonitorSchema),
  getMonitor,
);

export default router;
