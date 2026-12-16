import express from "express";
import cors from "cors";
import helmet from "helmet";
import bedRoutes from "./routes/bedRoutes.js";
import admissionRoutes from "./routes/admissionRoutes.js";
import morgan from "morgan";
import dischargeRoutes from "./routes/dischargeRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import mongoose from "mongoose";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import consultationRoutes from "./routes/consultationRoutes.js";
import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "HIMS API is running",
  });
});

app.get("/api/health", (req, res) => {
  const connected =
    mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,
    message: connected
      ? "HIMS API is healthy"
      : "Database connection unavailable",
    database: connected
      ? "Connected"
      : "Disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/consultations", consultationRoutes);
app.use("/api/beds", bedRoutes);
app.use("/api/admissions", admissionRoutes);
app.use("/api/bills", billingRoutes);
app.use("/api/discharges", dischargeRoutes);
app.use("/api/dashboard", dashboardRoutes);


app.use(notFound);
app.use(errorHandler);

export default app;