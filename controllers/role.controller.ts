import type {
  Request,
  Response,
} from "express";

import Role from "../models/role.model.js";

import {
  successResponse,
  errorResponse,
} from "../utils/response.js";

export const createRole = async (
  req: Request,
  res: Response
) => {

  try {

    const {
      role_name,
      modules,
    } = req.body;

    const existingRole =
      await Role.findOne({
        role_name,
      });

    if (existingRole) {

      return errorResponse(
        res,
        "Role already exists",
        400
      );

    }

    const role =
      await Role.create({
        role_name,

        modules,
      });

    return successResponse(
      res,
      "Role created successfully",

      role,

      201
    );

  } catch (error) {

    return errorResponse(
      res,
      "Server Error",
      500
    );

  }
};