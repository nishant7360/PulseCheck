import { Router } from "express";
import { liveness, readiness, healthCheck } from "./health.controller";

const router = Router();

router.get("/", healthCheck);
router.get("/live", liveness);
router.get("/ready", readiness);

export default router;
