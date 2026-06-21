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
import Client from "../models/client.model.js";
import Report from "../models/report.model.js";
import csv from "csv-parser";
import { Readable } from "stream";
import { generateUniqueReportId } from "../utils/generateReportId.js";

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

        user: {
          role_id: user.role_id,
          email: user.email,
          is_super_admin: user.is_super_admin,
          full_name: user.name,
          type:"user"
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


export const getClients =
  async (
    req: any,
    res: Response
  ) => {

    try {

      const {
        page = 1,
        limit = 10,
        search = "",
        gender = "",
        sortBy = "newest",
      } = req.body;
      console.log("req body", req.body)
      const skip =
        (page - 1) * limit;

      const match: any = {};

      /*
        Search
      */

      if (search) {

        match.$or = [

          {
            full_name: {
              $regex: search,
              $options: "i",
            },
          },

          {
            email: {
              $regex: search,
              $options: "i",
            },
          },

          {
            mobile: {
              $regex: search,
              $options: "i",
            },
          },

          {
            address: {
              $regex: search,
              $options: "i",
            },
          },

          {
            gender: {
              $regex: search,
              $options: "i",
            },
          },

        ];
      }

      /*
        Gender Filter
      */

      if (gender) {

        match.gender =
          gender;
      }

      /*
        Sort
      */

      let sortStage: any = {
        createdAt: -1,
      };

      switch (
      sortBy
      ) {

        case "oldest":

          sortStage = {
            createdAt: 1,
          };

          break;

        case "name_asc":

          sortStage = {
            full_name: 1,
          };

          break;

        case "name_desc":

          sortStage = {
            full_name: -1,
          };

          break;
      }

      const result =
        await Client.aggregate([

          {
            $match: match,
          },

          {
            $facet: {

              data: [

                {
                  $sort:
                    sortStage,
                },

                {
                  $skip:
                    skip,
                },

                {
                  $limit:
                    limit,
                },

                {
                  $project: {
                    password: 0,
                  },
                },

              ],

              totalCount: [

                {
                  $count:
                    "count",
                },

              ],

            },

          },

        ]);

      const clients =
        result?.[0]
          ?.data || [];

      const total =
        result?.[0]
          ?.totalCount?.[0]
          ?.count || 0;

      return res.status(200).json({

        success: true,

        data: clients,

        pagination: {

          currentPage:
            page,

          totalPages:
            Math.ceil(
              total /
              limit
            ),

          total,

          limit,

        },

      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({

        success: false,

        message:
          "Failed to fetch clients",

      });

    }
  };

export const getProfile =
  async (
    req: any,
    res: any
  ) => {

    try {
      const clientId =
        req.body?.clientId;

      const client =
        await Client.findOne(
          { client_id: clientId }
        ).select("-password");

      if (!client) {
        return res.status(500).json({
          success: false,
          message:
            "Failed to fetch profile",
        });
      }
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
      const clientId =
        req.body?.clientId;

      const client =
        await Client.findOne(
          { client_id: clientId }
        ).select("-password");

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
      const clientId =
        req.body?.clientId;
      console.log("history body",req.body)
      const client =
        await Client.findOne(
          { client_id: clientId }
        ).select("-password");

      if (!client) {
        return res.status(500).json({
          success: false,

          message:
            "Failed to fetch latest report",
        });
      }
      const page =
        Number(req.body.page) || 1;

      const limit =
        Number(req.body.limit) || 10;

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


// export const uploadReport =
//   async (
//     req: any,
//     res: any
//   ) => {

//     try {

//       const {
//         clientId,
//       } = req.body;

//       if (!clientId) {

//         return res.status(400).json({

//           success: false,

//           message:
//             "Client Id is required",

//         });

//       }

//       if (!req.file) {

//         return res.status(400).json({

//           success: false,

//           message:
//             "CSV file is required",

//         });

//       }

//       const rows: any[] =
//         [];

//       const stream =
//         Readable.from(
//           req.file.buffer
//         );

//       stream
//         .pipe(csv())

//         .on(
//           "data",
//           (
//             row
//           ) => {

//             rows.push(row);

//           }
//         )

//         .on(
//           "end",
//           async () => {

//             try {

//               if (
//                 !rows.length
//               ) {

//                 return res.status(400).json({

//                   success: false,

//                   message:
//                     "CSV contains no records",

//                 });

//               }

//               /*
//                 Validate Columns
//               */

//               const requiredColumns = [

//                 "report_date",

//                 "hemoglobin",

//                 "vitamin_d",

//                 "cholesterol",

//                 "blood_sugar_fasting",

//                 "creatinine",

//                 "urine_protein",

//                 "bmi",

//                 "doctor_notes",

//               ];

//               const csvColumns =
//                 Object.keys(
//                   rows[0]
//                 );

//               const missingColumns =
//                 requiredColumns.filter(
//                   (
//                     column
//                   ) =>
//                     !csvColumns.includes(
//                       column
//                     )
//                 );

//               if (
//                 missingColumns.length
//               ) {

//                 return res.status(400).json({

//                   success: false,

//                   message:
//                     `Missing columns: ${missingColumns.join(", ")}`,

//                 });

//               }

//               /*
//                 Existing Reports Count
//               */

//               const existingReportsCount =
//                 await Report.countDocuments({

//                   client_id:
//                     Number(
//                       clientId
//                     ),

//                 });

//               /*
//                 Prepare Reports
//               */

//               const reports =
//                 rows.map(
//                   (
//                     row: any,
//                     index: number
//                   ) => ({

//                     report_id:

//                       `RPT${clientId}${existingReportsCount +
//                       index +
//                       1
//                       }`,

//                     client_id:
//                       Number(
//                         clientId
//                       ),

//                     report_date:
//                       new Date(
//                         row.report_date
//                       ),

//                     hemoglobin:
//                       Number(
//                         row.hemoglobin
//                       ),

//                     vitamin_d:
//                       Number(
//                         row.vitamin_d
//                       ),

//                     cholesterol:
//                       Number(
//                         row.cholesterol
//                       ),

//                     blood_sugar_fasting:
//                       Number(
//                         row.blood_sugar_fasting
//                       ),

//                     creatinine:
//                       Number(
//                         row.creatinine
//                       ),

//                     urine_protein:
//                       row.urine_protein,

//                     bmi:
//                       Number(
//                         row.bmi
//                       ),

//                     doctor_notes:
//                       row.doctor_notes,

//                   })
//                 );

//               /*
//                 Insert Reports
//               */

//               const insertedReports =
//                 await Report.insertMany(
//                   reports
//                 );

//               return res.status(200).json({

//                 success: true,

//                 message:
//                   "Reports uploaded successfully",

//                 count:
//                   insertedReports.length,

//               });

//             } catch (error) {

//               console.log(
//                 error
//               );

//               return res.status(500).json({

//                 success: false,

//                 message:
//                   "Failed to save reports",

//               });

//             }

//           }
//         );

//     } catch (error) {

//       console.log(error);

//       return res.status(500).json({

//         success: false,

//         message:
//           "Upload failed",

//       });

//     }

//   };

export const uploadReport = async (
  req: any,
  res: any
) => {
  try {
    const { clientId } = req.body;

    if (!clientId) {
      return res.status(400).json({
        success: false,
        message: "Client Id is required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "CSV file is required",
      });
    }

    const rows: any[] = [];

    Readable.from(req.file.buffer)
      .pipe(csv())

      .on("data", (row) => {
        rows.push(row);
      })

      .on("end", async () => {
        try {
          if (!rows.length) {
            return res.status(400).json({
              success: false,
              message:
                "CSV contains no records",
            });
          }

          const requiredColumns = [
            "report_date",
            "hemoglobin",
            "vitamin_d",
            "cholesterol",
            "blood_sugar_fasting",
            "creatinine",
            "urine_protein",
            "bmi",
            "doctor_notes",
          ];

          const csvColumns = Object.keys(
            rows[0]
          );

          const missingColumns =
            requiredColumns.filter(
              (column) =>
                !csvColumns.includes(column)
            );

          if (missingColumns.length) {
            return res.status(400).json({
              success: false,
              message: `Missing columns: ${missingColumns.join(
                ", "
              )}`,
            });
          }

          const reports = await Promise.all(
            rows.map(async (row) => {
              const reportId =
                await generateUniqueReportId(
                  Number(clientId)
                );

              return {
                report_id: reportId,

                client_id: Number(clientId),

                report_date: new Date(
                  row.report_date
                ),

                hemoglobin: Number(
                  row.hemoglobin
                ),

                vitamin_d: Number(
                  row.vitamin_d
                ),

                cholesterol: Number(
                  row.cholesterol
                ),

                blood_sugar_fasting:
                  Number(
                    row.blood_sugar_fasting
                  ),

                creatinine: Number(
                  row.creatinine
                ),

                urine_protein:
                  row.urine_protein,

                bmi: Number(row.bmi),

                doctor_notes:
                  row.doctor_notes,
              };
            })
          );

          console.log(
            "Generated IDs:",
            reports.map(
              (report) => report.report_id
            )
          );

          const insertedReports =
            await Report.insertMany(
              reports,
              {
                ordered: true,
              }
            );

          return res.status(200).json({
            success: true,
            message:
              "Reports uploaded successfully",
            count:
              insertedReports.length,
          });
        } catch (error: any) {
          console.error(error);

          if (error.code === 11000) {
            return res.status(409).json({
              success: false,
              message:
                "Duplicate report ID detected. Please try again.",
            });
          }

          return res.status(500).json({
            success: false,
            message:
              "Failed to save reports",
          });
        }
      })

      .on("error", (error) => {
        console.error(error);

        return res.status(500).json({
          success: false,
          message:
            "Failed to parse CSV",
        });
      });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Upload failed",
    });
  }
};