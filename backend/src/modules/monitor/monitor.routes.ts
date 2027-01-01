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
  updateMonitorSchema,
} from "./monitor.schema";

import {
  createMonitor,
  deleteMonitor,
  getMonitor,
  getMonitors,
  pauseMonitor,
  resumeMonitor,
  updateMonitor,
} from "./monitor.controller";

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

router.patch(
  "/:monitorId",
  authenticate,
  requireActiveSession,
  requireVerifiedEmail,
  requirePermissions(Permission.MONITOR_UPDATE),
  validate(updateMonitorSchema),
  updateMonitor,
);

router.patch(
  "/:monitorId/pause",
  authenticate,
  requireActiveSession,
  requireVerifiedEmail,
  requirePermissions(Permission.MONITOR_UPDATE),
  validate(getMonitorSchema),
  pauseMonitor,
);

router.patch(
  "/:monitorId/resume",
  authenticate,
  requireActiveSession,
  requireVerifiedEmail,
  requirePermissions(Permission.MONITOR_UPDATE),
  validate(getMonitorSchema),
  resumeMonitor,
);

router.delete(
  "/:monitorId",
  authenticate,
  requireActiveSession,
  requireVerifiedEmail,
  requirePermissions(Permission.MONITOR_DELETE),
  validate(getMonitorSchema),
  deleteMonitor,
);

export default router;
