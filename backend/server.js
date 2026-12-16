
import "dotenv/config";
import dns from "node:dns";
import Bed from "./models/Bed.js";
import Admission from "./models/Admission.js";
import Consultation from "./models/Consultation.js";
import app from "./app.js";
import Bill from "./models/Bill.js";
import Payment from "./models/Payment.js";
import connectDB from "./config/db.js";
import Appointment from "./models/Appointment.js";
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB first
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
    await connectDB();
    await Appointment.init();
    await connectDB();
    await connectDB();
    await Bill.init();
await Payment.init();
await Appointment.init();
await Consultation.init();
await Bed.init();
await Admission.init();
await Appointment.init();
await Consultation.init();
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