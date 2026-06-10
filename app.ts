import express from "express";

import cors from "cors";

import helmet from "helmet";

import morgan from "morgan";

import routes from "./routes/index.routes.js"

import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());

app.use(helmet());

app.use(morgan("dev"));

app.use(express.json());

app.use("/api", routes);

app.get("/api/test", (req, res) => {

  res.status(200).json({
    success: true,
    message: "Backend Working",
  });

});

export default app;