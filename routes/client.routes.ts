import express from "express";

import {
  clientLogin,
  getLatestReport,
  getProfile,
  getReportHistory,
} from "../controllers/client.controller.js";
import decryptMiddleware from "../middlewares/decrypt.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post(
  "/login",
  decryptMiddleware,
  clientLogin
);

router.get(
  "/profile",
  authMiddleware,
  getProfile
)

router.get(
  "/latest-report",
  authMiddleware,
  getLatestReport
);

router.get(
  "/report-history",
  authMiddleware,
  getReportHistory
);

export default router;