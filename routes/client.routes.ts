import express from "express";

import {
  clientLogin,
} from "../controllers/client.controller.js";
import decryptMiddleware from "../middlewares/decrypt.middleware.js";

const router = express.Router();

router.post(
  "/login",
  decryptMiddleware,
  clientLogin
);

export default router;