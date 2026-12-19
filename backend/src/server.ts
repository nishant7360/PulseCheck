import app from "./app";
import { env } from "./config/env";
import logger from "./lib/logger";
import gracefulShutdown from "./utils/gracefulShutdown";

const server = app.listen(env.PORT, () => {
  logger.info(
    { port: env.PORT, environment: env.NODE_ENV },
    "Server started successfully",
  );
});

process.on("SIGINT", () => {
  gracefulShutdown(server, "SIGINT");
});

process.on("SIGTERM", () => {
  gracefulShutdown(server, "SIGTERM");
});

process.on("unhandledRejection", (reason) => {
  logger.fatal({ err: reason }, "Unhandled promise rejection");

  gracefulShutdown(server, "unhandledRejection", 1);
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "Uncaught exception");

  gracefulShutdown(server, "uncaughtException", 1);
});
