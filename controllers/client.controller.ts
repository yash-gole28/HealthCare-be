import bcrypt from "bcryptjs";

import type {
  Request,
  Response,
} from "express";

import Client from "../models/client.model.js";

import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt.js";

import {
  successResponse,
  errorResponse,
} from "../utils/response.js";

export const clientLogin = async (
  req: Request,
  res: Response
) => {

  try {

    const {
      email,
      password,
    } = req.body;

    const client =
      await Client.findOne({
        email,
      });

    if (!client) {

      return errorResponse(
        res,
        "Client not found",
        404
      );

    }

    const isPasswordValid =
      await bcrypt.compare(
        password,
        client.password
      );

    if (!isPasswordValid) {

      return errorResponse(
        res,
        "Invalid credentials",
        401
      );

    }

    const accessToken =
      generateAccessToken({
        id: client._id,

        type: "client",
      });

    const refreshToken =
      generateRefreshToken({
        id: client._id,
      });

    return successResponse(
      res,
      "Client login successful",

      {
        accessToken,

        refreshToken,

        client,
      }
    );

  } catch (error) {
    console.log("error",error)
    return errorResponse(
      res,
      "Server Error",
      500
    );

  }
};