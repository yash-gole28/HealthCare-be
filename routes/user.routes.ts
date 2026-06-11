import express from "express";

import {
  addUser,
  getClients,
  getLatestReport,
  getProfile,
  getReportHistory,
  uploadReport,
  userLogin,
} from "../controllers/user.controller.js";
import decryptMiddleware from "../middlewares/decrypt.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";

const router = express.Router();

router.post(
  "/login",
  decryptMiddleware,
  userLogin
);

router.post(
  "/add-user",
  decryptMiddleware,
  addUser
);

router.post(
  "/client-list",
  decryptMiddleware,
  authMiddleware,
  getClients
);

router.post(
  "/details",
  decryptMiddleware,
  authMiddleware,
  getProfile
)

router.post(
  "/latest-report",
  decryptMiddleware,
  authMiddleware,
  getLatestReport
);

router.post(
  "/report-history",
  decryptMiddleware,
  authMiddleware,
  getReportHistory
);

router.post(
  "/upload-report",
  authMiddleware,
  upload.single("file"),
  uploadReport
);

export default router;