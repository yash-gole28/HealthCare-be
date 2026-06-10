import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  decryptData,
} from "../utils/crypto.js";

const decryptMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  try {
    const isEncrypted =
      req.headers[
        "x-encrypted"
      ] === "true";


    if (!isEncrypted) {
      return next();
    }

    if (!req.body?.payload) {
      return res.status(400).json({
        success: false,
        message:
          "Encrypted payload missing",
      });

    }

    const decryptedData =
      decryptData(
        req.body.payload
      );
  
    req.body =
      decryptedData;

    next();

  } catch (error) {
    console.log("error",error)
    return res.status(400).json({
      success: false,
      message:
        "Invalid encrypted payload",
    });

  }
};

export default decryptMiddleware;