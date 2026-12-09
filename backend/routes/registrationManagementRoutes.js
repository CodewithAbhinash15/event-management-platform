
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getEventRegistrations,
  cancelRegistration,
  exportRegistrationsCSV,
} = require("../controllers/registrationManagementController");

router.get("/:eventId/export", protect, exportRegistrationsCSV);

router.get("/:eventId", protect, getEventRegistrations);

router.patch(
  "/:eventId/:registrationId/cancel",
  protect,
  cancelRegistration
);

module.exports = router;
