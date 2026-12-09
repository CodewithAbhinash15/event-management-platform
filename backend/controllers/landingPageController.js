
const Event = require("../models/Event");

// ======================================
// SAVE OR UPDATE LANDING PAGE
// ======================================
const updateLandingPage = async (req, res) => {
  try {
    const { eventId } = req.params;

    const {
      headline,
      subheading,
      theme,
      sections,
      slug,
    } = req.body;

    // Find event belonging to logged-in organization
    const event = await Event.findOne({
      _id: eventId,
      organization: req.organizationId,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    // Initialize landing page if missing
    if (!event.landingPage) {
      event.landingPage = {};
    }

    // Update slug
    if (slug !== undefined) {
      const normalizedSlug = slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

      if (!normalizedSlug) {
        return res.status(400).json({
          message: "Please provide a valid slug",
        });
      }

      // Check duplicate slug
      const existingSlug = await Event.findOne({
        "landingPage.slug": normalizedSlug,
        _id: { $ne: eventId },
      });

      if (existingSlug) {
        return res.status(409).json({
          message: "This landing page URL is already in use",
        });
      }

      event.landingPage.slug = normalizedSlug;
    }

    // Update headline
    if (headline !== undefined) {
      event.landingPage.headline = headline;
    }

    // Update subheading
    if (subheading !== undefined) {
      event.landingPage.subheading = subheading;
    }

    // Update theme
    if (theme !== undefined) {
      const currentTheme =
        event.landingPage.theme?.toObject?.() ||
        event.landingPage.theme ||
        {};

      event.landingPage.theme = {
        ...currentTheme,
        ...theme,
      };
    }

    // Update sections
    if (sections !== undefined) {
      if (!Array.isArray(sections)) {
        return res.status(400).json({
          message: "Sections must be an array",
        });
      }

      event.landingPage.sections = sections;
    }

    // Save changes
    await event.save();

    return res.status(200).json({
      message: "Landing page saved successfully",
      landingPage: event.landingPage,
    });

  } catch (error) {
    console.error("Landing Page Update Error:", error);

    return res.status(500).json({
      message: "Landing page update failed",
      error: error.message,
    });
  }
};


// ======================================
// GET LANDING PAGE FOR ORGANIZATION
// ======================================
const getLandingPage = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organizationId,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Landing page fetched successfully",
      landingPage: event.landingPage || {},
    });

  } catch (error) {
    console.error("Get Landing Page Error:", error);

    return res.status(500).json({
      message: "Failed to fetch landing page",
      error: error.message,
    });
  }
};


// ======================================
// EXPORT CONTROLLERS
// ======================================
module.exports = {
  updateLandingPage,
  getLandingPage,
};
