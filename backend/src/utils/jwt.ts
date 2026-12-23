import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env";

const accessTokenSchema = z.object({
  sub: z.uuid(),
  sid: z.uuid(),
  role: z.enum(["USER", "ADMIN"]),
  iat: z.number(),
  exp: z.number(),
});

export type AccessTokenPayload = z.infer<typeof accessTokenSchema>;

type AccessTokenInput = Pick<AccessTokenPayload, "sub" | "sid" | "role">;

export const generateAccessToken = (payload: AccessTokenInput): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ["HS256"],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });

  return accessTokenSchema.parse(decoded);
};
