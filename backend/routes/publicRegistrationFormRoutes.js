
const express = require("express");
const router = express.Router();

const {
  getPublicRegistrationForm,
} = require("../controllers/publicRegistrationFormController");

// Get registration form using public event slug
router.get("/:slug", getPublicRegistrationForm);

module.exports = router;
