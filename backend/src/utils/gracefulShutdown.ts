import type { Server } from "node:http";
import logger from "../lib/logger";
import prisma from "../lib/prisma";

let isShuttingDown = false;

const gracefulShutdown = (
  server: Server,
  signal: string,
  exitCode: number = 0,
): void => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  logger.info({ signal }, "Graceful shutdown initiated");

  const timeout = setTimeout(() => {
    logger.fatal("Shutdown timed out. Forcing exit.");

    process.exit(1);
  }, 10000);

  server.close(async (error) => {
    try {
      if (error) throw error;

      logger.info("HTTP server closed");

      await prisma.$disconnect();

      logger.info("Database disconnected");

      clearTimeout(timeout);

      logger.info("Graceful shutdown completed");

      process.exit(exitCode);
    } catch (error) {
      clearTimeout(timeout);

      logger.error({ err: error }, "Shutdown failed");

      process.exit(1);
    }
  });
};

export default gracefulShutdown;
