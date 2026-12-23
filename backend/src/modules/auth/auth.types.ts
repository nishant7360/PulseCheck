import type { RegisterInput } from "./auth.schema";

export type RegisterUserInput = Pick<
  RegisterInput["body"],
  "name" | "email" | "password"
>;
