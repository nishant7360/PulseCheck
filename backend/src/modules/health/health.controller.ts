import type { Request, Response } from "express";
import { checkDatabaseHealth, getSystemHealth } from "./health.service";
import ApiResponse from "../../utils/ApiResponse";

export const liveness = (req: Request, res: Response) => {
  res.status(200).json(
    new ApiResponse(
      200,
      {
        status: "UP",
        uptime: Math.floor(process.uptime()),
      },
      "Application is alive",
    ),
  );
};

export const readiness = async (req: Request, res: Response) => {
  const database = await checkDatabaseHealth();
  const isReady = database.status == "UP";

  const statusCode = isReady ? 200 : 503;
  res
    .status(statusCode)
    .json(
      new ApiResponse(
        statusCode,
        { status: isReady ? "READY" : "NOT_READY" },
        isReady ? "Application is ready" : "Application is not ready",
      ),
    );
};

export const healthCheck = async (req: Request, res: Response) => {
  const database = await checkDatabaseHealth();
  const system = getSystemHealth();

  const isHealthy = database.status == "UP";

  const statusCode = isHealthy ? 200 : 503;
  res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      {
        status: isHealthy ? "UP" : "DOWN",
        services: {
          database,
        },
        system,
      },
      isHealthy ? "Application is healthy" : "Application is unhealthy",
    ),
  );
};
