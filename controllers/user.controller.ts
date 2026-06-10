import bcrypt from "bcryptjs";

import type {
  Request,
  Response,
} from "express";

import User from "../models/user.model.js";

import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt.js";

import {
  successResponse,
  errorResponse,
} from "../utils/response.js";
import Role from "../models/role.model.js";

export const userLogin = async (
  req: Request,
  res: Response
) => {

  try {

    const {
      email,
      password,
    } = req.body;
   
    const user =
      await User.findOne({
        email,
      }).populate("role_id");

    if (!user) {

      return errorResponse(
        res,
        "User not found",
        404
      );

    }

    const isPasswordValid =
      await bcrypt.compare(
        password,
        user.password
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
        id: user._id,

        role_id:
          user.role_id,

        is_super_admin:
          user.is_super_admin,

        type: "user",
      });

    const refreshToken =
      generateRefreshToken({
        id: user._id,
      });

    return successResponse(
      res,
      "User login successful",

      {
        accessToken,

        refreshToken,

        user:{
         role_id:  user.role_id,
         email : user.email,
         is_super_admin: user.is_super_admin,
         name : user.name
        },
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


export const addUser = async (
  req: Request,
  res: Response
) => {

  try {

    const {
      name,
      email,
      role_id,
      is_super_admin,
    } = req.body;

    const existingUser =
      await User.findOne({
        email,
      });

    if (existingUser) {

      return errorResponse(
        res,
        "User already exists",
        400
      );

    }

    const role =
      await Role.findById(
        role_id
      );

    if (!role) {

      return errorResponse(
        res,
        "Role not found",
        404
      );

    }

    const firstName =
      name
        .trim()
        .split(" ")[0]
        .toLowerCase();

    const defaultPassword =
      `${firstName}@123`;

    const hashedPassword =
      await bcrypt.hash(
        defaultPassword,
        10
      );

    const user =
      await User.create({
        name,

        email,

        role_id,

        is_super_admin:
          is_super_admin ||
          false,

        password:
          hashedPassword,
      });

    return successResponse(
      res,
      "User created successfully",

      {
        user,

        defaultPassword,
      },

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