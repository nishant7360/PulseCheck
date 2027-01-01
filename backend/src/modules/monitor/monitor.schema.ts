import { z } from "zod";

export const createMonitorSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100),

      url: z
        .string()
        .trim()
        .max(2048)
        .pipe(
          z.url({
            protocol: /^https?$/,
          }),
        ),

      method: z.enum(["GET", "HEAD"]).default("GET"),

      intervalSeconds: z.number().int().min(30).max(3600).default(60),

      timeoutSeconds: z.number().int().min(1).max(30).default(10),
    })
    .refine((data) => data.timeoutSeconds < data.intervalSeconds, {
      message: "Timeout must be less than monitoring interval",
      path: ["timeoutSeconds"],
    }),
});

export const listMonitorsSchema = z.object({
  query: z.object({
    search: z.string().trim().min(1).max(100).optional(),

    status: z.enum(["PENDING", "UP", "DOWN"]).optional(),

    isActive: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),

    sortBy: z.enum(["createdAt", "updatedAt", "name"]).default("createdAt"),

    sortOrder: z.enum(["asc", "desc"]).default("desc"),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    cursor: z.string().min(1).max(2048).optional(),
  }),
});

export const monitorCursorSchema = z.object({
  id: z.uuid(),

  value: z.string().min(1).max(100),

  sortBy: z.enum(["createdAt", "updatedAt", "name"]),

  sortOrder: z.enum(["asc", "desc"]),

  filters: z.string().max(1024),
});

export const getMonitorSchema = z.object({
  params: z.object({
    monitorId: z.uuid(),
  }),
});

export const updateMonitorSchema = z.object({
  params: z.object({
    monitorId: z.uuid(),
  }),

  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),

      url: z
        .string()
        .trim()
        .max(2048)
        .pipe(
          z.url({
            protocol: /^https?$/,
          }),
        )
        .optional(),

      method: z.enum(["GET", "HEAD"]).optional(),

      intervalSeconds: z.number().int().min(30).max(3600).optional(),

      timeoutSeconds: z.number().int().min(1).max(30).optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided",
    }),
});

export type UpdateMonitorInput = z.infer<typeof updateMonitorSchema>;

export type GetMonitorInput = z.infer<typeof getMonitorSchema>;

export type MonitorCursor = z.infer<typeof monitorCursorSchema>;

export type ListMonitorsInput = z.infer<typeof listMonitorsSchema>;

export type CreateMonitorInput = z.infer<typeof createMonitorSchema>;
