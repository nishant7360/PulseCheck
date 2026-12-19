import prisma from "../../lib/prisma";
import logger from "../../lib/logger";
import { performance } from "node:perf_hooks";

export const checkDatabaseHealth = async () => {
  const startTime = performance.now();

  try {
    await prisma.$queryRaw`SELECT 1`;

    return {
      status: "UP" as const,
      responseTime: Math.round(performance.now() - startTime),
    };
  } catch (err) {
    logger.error({ err: err }, "Database health check failed");

    return {
      status: "DOWN" as const,
      responseTime: Math.round(performance.now() - startTime),
    };
  }
};

export const getSystemHealth = () => {
  const memory = process.memoryUsage();

  return {
    uptime: Math.floor(process.uptime()),
    memory: {
      rss: Math.round(memory.rss / 1024 / 1024),
      heapTotal: Math.round(memory.heapTotal / 1024 / 1024),
      heapUsed: Math.round(memory.heapUsed / 1024 / 1024),
    },
    timestamp: new Date().toISOString(),
  };
};
