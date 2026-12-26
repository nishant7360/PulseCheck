import type { RequestHandler } from "express";

import { rolePermissions, type PermissionType } from "../config/permissions";

import AppError from "../utils/AppError";

export const requirePermissions = (
  ...requiredPermissions: PermissionType[]
): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Unauthorized", 401));
    }

    const userPermissions = rolePermissions[req.user.role] ?? [];

    const hasPermission = requiredPermissions.every((permission) =>
      userPermissions.includes(permission),
    );

    if (!hasPermission) {
      return next(new AppError("Insufficient permissions", 403));
    }

    next();
  };
};
