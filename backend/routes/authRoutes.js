
import express from "express";
import rateLimit from "express-rate-limit";

import {
  login,
  getMe,
  logout,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

import validate from "../middleware/validate.js";
import { loginSchema } from "../validators/authValidator.js";

const router = express.Router();

// Prevent excessive login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message:
      "Too many login attempts. Please try again later.",
  },
});

// Public route
router.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  login
);

// Protected routes
router.get("/me", protect, getMe);

router.post("/logout", protect, logout);

// Admin-only route for testing role permissions
router.get(
  "/admin-check",
  protect,
  authorize("Admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
    });
  }
);

export default router;
