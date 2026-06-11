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
import Report from "../models/report.model.js";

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

        client: {
          ...client.toObject(),

          type: "client",
        },
      }
    );

  } catch (error) {
    console.log("error", error)
    return errorResponse(
      res,
      "Server Error",
      500
    );

  }
};


export const getProfile =
  async (
    req: any,
    res: any
  ) => {

    try {

      const clientId =
        req.user?.id;

      const client =
        await Client.findById(
          clientId
        ).select("-password");

      return res.status(200).json({
        success: true,
        data: client,
      });

    } catch (error) {

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch profile",
      });

    }
  };


export const getLatestReport =
  async (
    req: any,
    res: Response
  ) => {

    try {
      const client = await Client.findById(req.user.id)
      console.log("client data", client)
      if (!client) {
        return res.status(500).json({
          success: false,

          message:
            "Failed to fetch latest report",
        });
      }
      const latestReport =
        await Report.findOne({
          client_id:
            client.client_id,
        })

          .sort({
            report_date: -1,
          });

      return res.status(200).json({
        success: true,

        data: latestReport,
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({
        success: false,

        message:
          "Failed to fetch latest report",
      });
    }
  };


export const getReportHistory =
  async (
    req: any,
    res: Response
  ) => {

    try {
      const client = await Client.findById(req.user.id)
      console.log("client data", client)
      if (!client) {
        return res.status(500).json({
          success: false,

          message:
            "Failed to fetch latest report",
        });
      }
      const page =
        Number(req.query.page) || 1;

      const limit =
        Number(req.query.limit) || 10;

      const skip =
        (page - 1) * limit;

      const reports =
        await Report.find({
          client_id:
            client.client_id,
        })

          .sort({
            report_date: -1,
          })

          .skip(skip)

          .limit(limit);

      const totalReports =
        await Report.countDocuments({
          client_id:
            client.client_id,
        });

      return res.status(200).json({
        success: true,

        data: reports,

        pagination: {
          total:
            totalReports,

          currentPage:
            page,

          totalPages:
            Math.ceil(
              totalReports /
              limit
            ),

          limit,
        },
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({
        success: false,

        message:
          "Failed to fetch report history",
      });
    }
  };