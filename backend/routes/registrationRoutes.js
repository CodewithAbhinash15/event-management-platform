
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  saveRegistrationForm,
  getRegistrationForm,
} = require("../controllers/registrationController");

// Create or update form
router.put("/:eventId", protect, saveRegistrationForm);

// Get form
router.get("/:eventId", protect, getRegistrationForm);

module.exports = router;
