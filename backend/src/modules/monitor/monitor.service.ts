import prisma from "../../lib/prisma";
import AppError from "../../utils/AppError";
import { env } from "../../config/env";

import { withSerializableTransaction } from "../../utils/transaction";

import type { CreateMonitorData, ListMonitorsQuery } from "./monitor.types";
import { Prisma } from "../../../generated/prisma/browser";
import { decodeCursor, encodeCursor } from "../../utils/cursor";
import { monitorCursorSchema } from "./monitor.schema";
import { monitorSelect } from "./monitor.select";

export const createUserMonitor = async (
  userId: string,
  data: CreateMonitorData,
) => {
  const url = new URL(data.url);

  if (url.username || url.password) {
    throw new AppError("URLs containing credentials are not allowed", 400);
  }

  url.hash = "";

  const normalizedUrl = url.toString();

  if (normalizedUrl.length > 2048) {
    throw new AppError("URL is too long", 400);
  }

  return await withSerializableTransaction(async (tx) => {
    const monitorCount = await tx.monitor.count({
      where: {
        userId,
      },
    });

    if (monitorCount >= env.MAX_MONITORS_PER_USER) {
      throw new AppError("Maximum monitor limit reached", 409);
    }

    return await tx.monitor.create({
      data: {
        userId,
        name: data.name,
        url: normalizedUrl,
        method: data.method,
        intervalSeconds: data.intervalSeconds,
        timeoutSeconds: data.timeoutSeconds,
      },
    });
  });
};

const buildMonitorFilters = (
  userId: string,
  query: ListMonitorsQuery,
): Prisma.MonitorWhereInput => {
  const where: Prisma.MonitorWhereInput = {
    userId,
  };

  if (query.status) {
    where.status = query.status;
  }

  if (query.isActive !== undefined) {
    where.isActive = query.isActive;
  }

  if (query.search) {
    where.OR = [
      {
        name: {
          contains: query.search,
          mode: "insensitive",
        },
      },
      {
        url: {
          contains: query.search,
          mode: "insensitive",
        },
      },
    ];
  }

  return where;
};

const buildCursorCondition = (
  query: ListMonitorsQuery,
  filterKey: string,
): Prisma.MonitorWhereInput | undefined => {
  if (!query.cursor) {
    return undefined;
  }

  const cursor = decodeCursor(query.cursor, monitorCursorSchema);

  if (
    cursor.sortBy !== query.sortBy ||
    cursor.sortOrder !== query.sortOrder ||
    cursor.filters !== filterKey
  ) {
    throw new AppError("Cursor does not match query parameters", 400);
  }

  const operator = query.sortOrder === "asc" ? "gt" : "lt";

  const value = query.sortBy === "name" ? cursor.value : new Date(cursor.value);

  if (value instanceof Date && Number.isNaN(value.getTime())) {
    throw new AppError("Invalid cursor date", 400);
  }

  return {
    OR: [
      {
        [query.sortBy]: {
          [operator]: value,
        },
      },
      {
        [query.sortBy]: value,

        id: {
          [operator]: cursor.id,
        },
      },
    ],
  };
};

export const getUserMonitors = async (
  userId: string,
  query: ListMonitorsQuery,
) => {
  const { limit, sortBy, sortOrder } = query;

  const filters = buildMonitorFilters(userId, query);

  const filterKey = JSON.stringify({
    search: query.search,
    status: query.status,
    isActive: query.isActive,
  });

  const cursorCondition = buildCursorCondition(query, filterKey);

  const where: Prisma.MonitorWhereInput = cursorCondition
    ? {
        AND: [filters, cursorCondition],
      }
    : filters;

  const monitors = await prisma.monitor.findMany({
    where,

    orderBy: [
      {
        [sortBy]: sortOrder,
      },
      {
        id: sortOrder,
      },
    ],

    take: limit + 1,

    select: monitorSelect,
  });

  const hasNextPage = monitors.length > limit;

  const items = hasNextPage ? monitors.slice(0, limit) : monitors;

  const lastMonitor = items[items.length - 1];

  let nextCursor: string | null = null;

  if (hasNextPage && lastMonitor) {
    const value = lastMonitor[sortBy];

    nextCursor = encodeCursor({
      id: lastMonitor.id,

      value: value instanceof Date ? value.toISOString() : value,

      sortBy,
      sortOrder,
      filters: filterKey,
    });
  }

  return {
    items,

    pagination: {
      limit,
      hasNextPage,
      nextCursor,
    },
  };
};

export const getUserMonitor = async (userId: string, monitorId: string) => {
  const monitor = await prisma.monitor.findUnique({
    where: {
      id: monitorId,
      userId,
    },

    select: monitorSelect,
  });

  if (!monitor) {
    throw new AppError("Monitor not found", 404);
  }

  return monitor;
};
