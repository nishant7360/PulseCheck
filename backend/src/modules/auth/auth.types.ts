import { AccessTokenPayload } from "../../utils/jwt";
import type { LoginInput, RegisterInput } from "./auth.schema";

export type RegisterUserInput = Pick<
  RegisterInput["body"],
  "name" | "email" | "password"
>;

export type LoginUserInput = LoginInput["body"];

export type SessionMetadata = {
  userAgent: string | null;
  ipAddress: string | null;
};

export type AuthenticatedUser = {
  id: string;
  sessionId: string;
  role: AccessTokenPayload["role"];
};
