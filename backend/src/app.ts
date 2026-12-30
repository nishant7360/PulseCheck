import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import loggerMiddleware from "./middlewares/logger.middleware";
import corsMiddleware from "./middlewares/cors.middleware";
import rateLimitMiddleware from "./middlewares/rate-limit.middleware";
import notFoundMiddleware from "./middlewares/not-found.middleware";
import errorMiddleware from "./middlewares/error.middleware";
import { csrfProtection } from "./middlewares/csrf.middleware";

import healthRouter from "./modules/health/health.routes";
import authRouter from "./modules/auth/auth.routes";
import monitorRouter from "./modules/monitor/monitor.routes";

const app = express();

app.use(loggerMiddleware);
app.use(helmet());
app.use(corsMiddleware);
app.use(rateLimitMiddleware);
app.use(csrfProtection);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.use("/api/v1/health", healthRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/monitors", monitorRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
