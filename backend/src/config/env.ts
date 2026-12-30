import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  DATABASE_URL: z.string().min(1),

  DIRECT_URL: z.string().min(1),

  LOG_LEVEL: z
    .enum(["trace", "debug", "info", "warn", "error", "fatal"])
    .default("info"),

  CLIENT_URL: z.url().default("http://localhost:5173"),

  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(15 * 60 * 1000),

  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  JWT_ACCESS_SECRET: z.string().min(64),

  JWT_ACCESS_EXPIRES_IN: z.coerce.number().int().positive().default(900),

  REFRESH_TOKEN_EXPIRES_IN: z.coerce.number().int().positive().default(604800),

  JWT_ISSUER: z.string().default("pulsecheck"),

  JWT_AUDIENCE: z.string().default("pulsecheck-client"),
  SMTP_HOST: z.string().min(1),

  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),

  SMTP_SECURE: z.stringbool().default(false),

  SMTP_USER: z.string().min(1),

  SMTP_PASS: z.string().min(1),

  EMAIL_FROM: z.string().min(1),

  EMAIL_VERIFICATION_EXPIRES_IN: z.coerce
    .number()
    .int()
    .positive()
    .default(86400),

  EMAIL_VERIFICATION_RESEND_COOLDOWN: z.coerce
    .number()
    .int()
    .positive()
    .default(60),

  PASSWORD_RESET_EXPIRES_IN: z.coerce.number().int().positive().default(900),

  PASSWORD_RESET_RESEND_COOLDOWN: z.coerce
    .number()
    .int()
    .positive()
    .default(60),

  MAX_MONITORS_PER_USER: z.coerce.number().int().positive().default(20),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment variables:",
    parsedEnv.error.flatten().fieldErrors,
  );

  process.exit(1);
}

export const env = parsedEnv.data;
