
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import AppError from "../utils/AppError.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return next(
        new AppError(
          "Authentication required. Please log in.",
          401
        )
      );
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(
        new AppError("Authentication token missing", 401)
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_SECRET,
        {
          algorithms: ["HS256"],
        }
      );
    } catch (error) {
      return next(
        new AppError(
          "Invalid or expired token. Please log in again.",
          401
        )
      );
    }

    const user = await User.findById(
      decoded.userId
    ).select("+tokenVersion");

    if (!user || !user.active) {
      return next(
        new AppError(
          "User account is unavailable",
          401
        )
      );
    }

    if (decoded.tokenVersion !== user.tokenVersion) {
      return next(
        new AppError(
          "Session expired. Please log in again.",
          401
        )
      );
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};
