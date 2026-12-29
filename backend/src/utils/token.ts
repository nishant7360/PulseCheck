import { randomBytes, createHash } from "node:crypto";
import { env } from "../config/env";

export const generateSecureToken = (): string => {
  return randomBytes(32).toString("hex");
};

export const generateRefreshToken = (): string => {
  return generateSecureToken();
};

export const hashToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};

export const getRefreshTokenExpiry = (): Date => {
  return new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_IN * 1000);
};

export const getVerificationTokenExpiry = (): Date => {
  return new Date(Date.now() + env.EMAIL_VERIFICATION_EXPIRES_IN * 1000);
};

export const getPasswordResetTokenExpiry = (): Date => {
  return new Date(Date.now() + env.PASSWORD_RESET_EXPIRES_IN * 1000);
};
