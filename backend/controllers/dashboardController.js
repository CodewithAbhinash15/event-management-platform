
const Organization = require("../models/Organization");
const Event = require("../models/Event");

const getDashboardStats = async (req, res) => {
  try {
    const organizationId = req.organizationId;

    const organization = await Organization.findById(
      organizationId
    ).select("-password");

    if (!organization) {
      return res.status(404).json({
        message: "Organization not found",
      });
    }

    const totalEvents = await Event.countDocuments({
      organization: organizationId,
    });

    const publishedEvents = await Event.countDocuments({
      organization: organizationId,
      status: "published",
    });

    const draftEvents = await Event.countDocuments({
      organization: organizationId,
      status: "draft",
    });

    const upcomingEvents = await Event.countDocuments({
      organization: organizationId,
      startDate: { $gte: new Date() },
    });

    res.status(200).json({
      message: "Dashboard data fetched successfully",

      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email,
      },

      statistics: {
        totalEvents,
        publishedEvents,
        draftEvents,
        upcomingEvents,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Dashboard error",
      error: error.message,
    });
  }
};

module.exports = { getDashboardStats };
