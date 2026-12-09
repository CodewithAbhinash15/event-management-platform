
const Event = require("../models/Event");

// ======================================
// CREATE EVENT
// ======================================
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      location,
      startDate,
      endDate,
      bannerImage,
    } = req.body;

    if (!title || !startDate || !endDate) {
      return res.status(400).json({
        message: "Title, start date and end date are required",
      });
    }

    if (
      isNaN(new Date(startDate).getTime()) ||
      isNaN(new Date(endDate).getTime())
    ) {
      return res.status(400).json({
        message: "Please provide valid dates",
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    const event = await Event.create({
      organization: req.organizationId,
      title,
      description,
      category,
      location,
      startDate,
      endDate,
      bannerImage,
    });

    return res.status(201).json({
      message: "Event created successfully",
      event,
    });

  } catch (error) {
    console.error("Create Event Error:", error);

    return res.status(500).json({
      message: "Failed to create event",
      error: error.message,
    });
  }
};


// ======================================
// GET ORGANIZATION EVENTS
// ======================================
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      organization: req.organizationId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      totalEvents: events.length,
      events,
    });

  } catch (error) {
    console.error("Get Events Error:", error);

    return res.status(500).json({
      message: "Failed to fetch events",
      error: error.message,
    });
  }
};


// ======================================
// PUBLISH EVENT
// ======================================
const publishEvent = async (req, res) => {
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

    if (!event.landingPage || !event.landingPage.slug) {
      return res.status(400).json({
        message: "Please create a landing page slug first",
      });
    }

    event.status = "published";

    await event.save();

    return res.status(200).json({
      message: "Event published successfully",
      event: {
        id: event._id,
        title: event.title,
        status: event.status,
        publicUrl: `/events/${event.landingPage.slug}`,
      },
    });

  } catch (error) {
    console.error("Publish Event Error:", error);

    return res.status(500).json({
      message: "Failed to publish event",
      error: error.message,
    });
  }
};


// ======================================
// EXPORT ALL FUNCTIONS
// ======================================
module.exports = {
  createEvent,
  getMyEvents,
  publishEvent,
};
