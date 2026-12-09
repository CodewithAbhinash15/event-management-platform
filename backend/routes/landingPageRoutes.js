
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  updateLandingPage,
  getLandingPage,
} = require("../controllers/landingPageController");

router.put("/:eventId", protect, updateLandingPage);

router.get("/:eventId", protect, getLandingPage);

module.exports = router;
