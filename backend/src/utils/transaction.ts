import { Prisma } from "../../generated/prisma/client";

import prisma from "../lib/prisma";
import logger from "../lib/logger";
import AppError from "./AppError";

const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

export const withSerializableTransaction = async <T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
  maxAttempts = 3,
): Promise<T> => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      const isRetryable =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034";

      if (!isRetryable) {
        throw error;
      }

      if (attempt === maxAttempts) {
        throw new AppError(
          "Concurrent operation conflict. Please try again.",
          503,
        );
      }

      const delay =
        50 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 50);

      logger.warn(
        {
          attempt,
          delay,
        },
        "Retrying serializable transaction",
      );

      await sleep(delay);
    }
  }

  throw new AppError("Transaction failed", 503);
};
