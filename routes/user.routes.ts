import express from "express";

import {
  addUser,
  userLogin,
} from "../controllers/user.controller.js";
import decryptMiddleware from "../middlewares/decrypt.middleware.js";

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

export default router;