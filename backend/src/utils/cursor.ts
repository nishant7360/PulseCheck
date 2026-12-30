import { z } from "zod";
import AppError from "./AppError";

export const encodeCursor = <T>(data: T): string => {
  return Buffer.from(JSON.stringify(data), "utf-8").toString("base64url");
};

export const decodeCursor = <T>(cursor: string, schema: z.ZodType<T>): T => {
  try {
    if (cursor.length > 2048 || !/^[A-Za-z0-9_-]+$/.test(cursor)) {
      throw new Error("Invalid encoding");
    }

    const decoded = Buffer.from(cursor, "base64url").toString("utf-8");

    const parsed: unknown = JSON.parse(decoded);

    return schema.parse(parsed);
  } catch {
    throw new AppError("Invalid pagination cursor", 400);
  }
};
