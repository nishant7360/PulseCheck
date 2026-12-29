import { email, z } from "zod";

export const registerSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100),

      email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
      password: z
        .string()
        .min(6, "Password must contain at least 6 characters")
        .max(128, "Password is too long"),

      confirmPassword: z.string().max(128),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
    password: z.string().min(1).max(128),
  }),
});

export const revokeSessionSchema = z.object({
  params: z.object({
    sessionId: z.uuid(),
  }),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().regex(/^[a-f0-9]{64}$/, "Invalid verification token"),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  }),
});

export const resetPasswordSchema = z.object({
  body: z
    .object({
      token: z.string().regex(/^[a-f0-9]{64}$/, "Invalid password reset token"),

      password: z
        .string()
        .min(6, "Password must contain at least 6 characters")
        .max(128, "Password is too long"),

      confirmPassword: z.string().max(128),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export type RevokeSessionInput = z.infer<typeof revokeSessionSchema>;

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
