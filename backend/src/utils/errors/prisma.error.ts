import { Prisma } from "../../../generated/prisma/client";
import AppError from "../AppError";

const handlePrismaError = (
  error: Prisma.PrismaClientKnownRequestError,
): AppError => {
  switch (error.code) {
    case "P2000":
      return new AppError("Provided value is too long", 400);

    case "P2002":
      return new AppError("A record with this value already exists", 409);

    case "P2003":
      return new AppError("Operation violates a relationship constraint", 409);

    case "P2011":
      return new AppError("Required field cannot be null", 400);

    case "P2025":
      return new AppError("Requested record not found", 404);

    case "P2024":
      return new AppError("Database temporarily unavailable", 503);

    default:
      return new AppError("Database operation failed", 500);
  }
};

export default handlePrismaError;
