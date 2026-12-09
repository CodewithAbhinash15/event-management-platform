
const express = require("express");
const router = express.Router();

const {
  createParticipantRegistration,
} = require("../controllers/registrationPublicController");

router.post("/:slug", createParticipantRegistration);

module.exports = router;
