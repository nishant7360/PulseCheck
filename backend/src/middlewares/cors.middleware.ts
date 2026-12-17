import cors from "cors";
import { env } from "node:process";

const corsMiddleware = cors({
  origin: env.CLIENT_URL,

  credentials: true,

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

export default corsMiddleware;
