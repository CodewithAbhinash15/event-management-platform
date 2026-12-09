
const express = require("express");
const router = express.Router();

const {
  createEvent,
  getMyEvents,
  publishEvent,
} = require("../controllers/eventController");

const protect = require("../middleware/authMiddleware");

router.post("/", protect, createEvent);

router.get("/my-events", protect, getMyEvents);

router.patch("/:eventId/publish", protect, publishEvent);

module.exports = router;
