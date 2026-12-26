import type { UserRole } from "../../generated/prisma/client";

export const Permission = {
  MONITOR_CREATE: "monitor:create",
  MONITOR_READ: "monitor:read",
  MONITOR_UPDATE: "monitor:update",
  MONITOR_DELETE: "monitor:delete",

  INCIDENT_READ: "incident:read",
  ANALYTICS_READ: "analytics:read",

  USER_READ: "user:read",
  USER_MANAGE: "user:manage",

  PLATFORM_STATS: "platform:stats",
} as const;

export type PermissionType = (typeof Permission)[keyof typeof Permission];

const userPermissions: PermissionType[] = [
  Permission.MONITOR_CREATE,
  Permission.MONITOR_READ,
  Permission.MONITOR_UPDATE,
  Permission.MONITOR_DELETE,
  Permission.INCIDENT_READ,
  Permission.ANALYTICS_READ,
];

export const rolePermissions: Record<UserRole, readonly PermissionType[]> = {
  USER: userPermissions,

  ADMIN: [
    ...userPermissions,
    Permission.USER_READ,
    Permission.USER_MANAGE,
    Permission.PLATFORM_STATS,
  ],
};
