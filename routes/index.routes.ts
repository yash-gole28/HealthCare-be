import express from "express";

import userRoutes from "./user.routes.js";

import clientRoutes from "./client.routes.js"

import roleRoutes from "./role.routes.js"

const router = express.Router();

router.use(
  "/user",
  userRoutes
);

router.use(
  "/client",
  clientRoutes
);

router.use(
  "/role",
  roleRoutes
);

export default router;