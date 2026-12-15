
import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";
import Appointment from "./models/Appointment.js";
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();
    await Appointment.init();

    // Start the Express server
    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );

      console.log(
        `Environment: ${process.env.NODE_ENV}`
      );
    });
  } catch (error) {
    console.error("Failed to start the server:", error.message);

    process.exit(1);
  }
};

startServer();