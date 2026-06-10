import jwt from "jsonwebtoken";

import type {
  Request,
  Response,
  NextFunction,
} from "express";

const authMiddleware =
  (
    req: any,
    res: Response,
    next: NextFunction
  ) => {

    try {
        
      const authHeader =
        req.headers.authorization;
        console.log("header", authHeader)
      if (!authHeader) {

        return res.status(401).json({
          success: false,
          message:
            "Unauthorized",
        });
      }

      const token =
        authHeader.split(
          " "
        )[1];
        console.log("token", token)
        console.log("jwt secret", process.env.JWT_SECRET!)
      const decoded =
        jwt.verify(
          token,
          process.env.JWT_SECRET!
        );

        console.log("decoded",decoded)
      /*
        Attach User
      */

      req.user = decoded;

      next();

    } catch (error) {
        console.log("error",error)
      return res.status(401).json({
        success: false,
        message:
          "Invalid token",
      });
    }
  };

export default authMiddleware;