import express from "express";
import loggerMiddleware from "./middlewares/logger.middleware";
import helmet from "helmet";
import corsMiddleware from "./middlewares/cors.middleware";
import rateLimitMiddleware from "./middlewares/rate-limit.middleware";
import notFoundMiddleware from "./middlewares/not-found.middleware";
import errorMiddleware from "./middlewares/error.middleware";

const app = express();

app.use(loggerMiddleware);
app.use(helmet());
app.use(corsMiddleware);
app.use(rateLimitMiddleware);

app.use(express.json({ limit: "10kb" }));

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
