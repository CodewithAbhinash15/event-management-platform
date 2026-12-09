
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const app = express();

// Middleware must come before routes
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const landingPageRoutes = require("./routes/landingPageRoutes");
const publicEventRoutes = require("./routes/publicEventRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const publicRegistrationRoutes = require("./routes/publicRegistrationRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const publicRegistrationFormRoutes = require("./routes/publicRegistrationFormRoutes");
const registrationManagementRoutes = require("./routes/registrationManagementRoutes");

// Register routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/landing-pages", landingPageRoutes);
app.use("/api/public/events", publicEventRoutes);
app.use("/api/registration-forms", registrationRoutes);
app.use("/api/public/registrations", publicRegistrationRoutes);
app.use("/api/tickets", ticketRoutes);
app.use(
  "/api/public/registration-forms",
  publicRegistrationFormRoutes
);
app.use("/api/registration-management", registrationManagementRoutes);


app.get("/", (req, res) => {
  res.send("Event Management API is running!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
