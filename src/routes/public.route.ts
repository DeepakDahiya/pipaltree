import express from "express";
import { getHealthStatus } from "../controllers/auth.controller";
export const router = express.Router();

router.get("/health", getHealthStatus);

export default router;
