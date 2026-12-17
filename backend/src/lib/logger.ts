import pino from "pino";
import { env } from "../config/env.js";

const logger = pino({
  level: env.LOG_LEVEL,

  transport:
    env.NODE_ENV === "development"
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:HH:MM:ss",
            ignore: "pid,hostname",
            singleLine: true,
          },
        }
      : undefined,

  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      'res.headers["set-cookie"]',
      "password",
      "passwordHash",
      "token",
    ],
    censor: "[REDACTED]",
  },
});

export default logger;
