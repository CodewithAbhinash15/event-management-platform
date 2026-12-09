
const Event = require("../models/Event");
const RegistrationForm = require("../models/RegistrationForm");

// Get registration form for a published event
const getPublicRegistrationForm = async (req, res) => {
  try {
    const { slug } = req.params;

    const event = await Event.findOne({
      "landingPage.slug": slug,
      status: "published",
    });

    if (!event) {
      return res.status(404).json({
        message: "Published event not found",
      });
    }

    const registrationForm = await RegistrationForm.findOne({
      event: event._id,
      isActive: true,
    }).select("title description fields");

    if (!registrationForm) {
      return res.status(404).json({
        message: "Registration form not found",
      });
    }

    return res.status(200).json({
      registrationForm,
    });
  } catch (error) {
    console.error("Public Registration Form Error:", error);

    return res.status(500).json({
      message: "Unable to load registration form",
      error: error.message,
    });
  }
};

module.exports = { getPublicRegistrationForm };
