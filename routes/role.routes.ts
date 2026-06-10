import express from "express";
import { createRole } from "../controllers/role.controller.js";
import decryptMiddleware from "../middlewares/decrypt.middleware.js";

const router = express.Router();

router.post(
  "/create",
  decryptMiddleware,
  createRole
);

export default router;