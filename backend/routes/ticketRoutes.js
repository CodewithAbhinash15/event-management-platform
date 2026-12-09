
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createTicket,
  getEventTickets,
  updateTicket,
} = require("../controllers/ticketController");

// Create ticket category
router.post("/:eventId", protect, createTicket);

// Get event tickets
router.get("/:eventId", protect, getEventTickets);

// Update ticket
router.patch("/:eventId/:ticketId", protect, updateTicket);

module.exports = router;
