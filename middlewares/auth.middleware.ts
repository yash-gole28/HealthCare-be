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
      const decoded =
        jwt.verify(
          token,
          process.env.JWT_SECRET!
        );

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