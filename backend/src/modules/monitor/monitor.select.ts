import type { Prisma } from "../../../generated/prisma/client";

export const monitorSelect = {
  id: true,
  name: true,
  url: true,
  method: true,

  intervalSeconds: true,
  timeoutSeconds: true,

  status: true,
  isActive: true,
  consecutiveFailures: true,

  lastCheckedAt: true,
  nextCheckAt: true,
  lastStatusChangeAt: true,

  version: true,

  createdAt: true,
  updatedAt: true,
} satisfies Prisma.MonitorSelect;

export type MonitorResponse = Prisma.MonitorGetPayload<{
  select: typeof monitorSelect;
}>;
