
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

const app = express();

// Security middleware
app.use(helmet());

// Allow requests from our frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parse incoming JSON data
app.use(express.json({ limit: "1mb" }));

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Log HTTP requests
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "HIMS API is running",
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: isConnected
      ? "HIMS backend is healthy"
      : "Database is unavailable",
    database: isConnected ? "Connected" : "Disconnected",
    timestamp: new Date().toISOString(),
  });
});

// Module routes will be added here

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;