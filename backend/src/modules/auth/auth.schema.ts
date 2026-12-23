import { email, z } from "zod";

export const registerSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100),

      email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
      password: z
        .string()
        .min(12, "Password must contain at least 12 characters")
        .max(128, "Password is too long"),

      confirmPassword: z.string().max(128),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
