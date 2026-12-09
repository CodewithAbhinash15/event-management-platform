
const express = require("express");
const router = express.Router();

const {
  getPublicEvent,
  getPublicEventTickets,
} = require("../controllers/publicEventController");

// Get published event details
router.get("/:slug", getPublicEvent);

// Get available public ticket categories
router.get("/:slug/tickets", getPublicEventTickets);

module.exports = router;
