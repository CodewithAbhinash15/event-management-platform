
const dns = require("node:dns");

// MongoDB Atlas DNS configuration
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const landingPageRoutes = require("./routes/landingPageRoutes");
const publicEventRoutes = require("./routes/publicEventRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const publicRegistrationRoutes = require("./routes/publicRegistrationRoutes");
const publicRegistrationFormRoutes = require("./routes/publicRegistrationFormRoutes");
const registrationManagementRoutes = require("./routes/registrationManagementRoutes");
const ticketRoutes = require("./routes/ticketRoutes");

const app = express();

// Connect MongoDB
connectDB();

// IMPORTANT: Middleware must come before all routes
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/landing-pages", landingPageRoutes);
app.use("/api/public/events", publicEventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/public/registrations", publicRegistrationRoutes);
app.use("/api/public/registration-forms", publicRegistrationFormRoutes);
app.use("/api/registration-management", registrationManagementRoutes);
app.use("/api/tickets", ticketRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("Event Management API is running!");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
