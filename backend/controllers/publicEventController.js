
const Event = require("../models/Event");
const Ticket = require("../models/Ticket");

// Get published public event details
const getPublicEvent = async (req, res) => {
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

    const eventData = event.toObject();

    // Show only enabled landing page sections
    if (eventData.landingPage) {
      eventData.landingPage.sections = (
        eventData.landingPage.sections || []
      )
        .filter((section) => section.enabled)
        .sort((a, b) => a.order - b.order);
    }

    return res.status(200).json({
      event: eventData,
    });
  } catch (error) {
    console.error("Public Event Error:", error);

    return res.status(500).json({
      message: "Unable to load event details",
      error: error.message,
    });
  }
};

// Get public event ticket categories
const getPublicEventTickets = async (req, res) => {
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

    const tickets = await Ticket.find({
      event: event._id,
      isActive: true,
    }).select("name description price capacity sold");

    const availableTickets = tickets.map((ticket) => ({
      _id: ticket._id,
      name: ticket.name,
      description: ticket.description,
      price: ticket.price,
      capacity: ticket.capacity,
      sold: ticket.sold,
      available: Math.max(0, ticket.capacity - ticket.sold),
    }));

    return res.status(200).json({
      tickets: availableTickets,
    });
  } catch (error) {
    console.error("Public Tickets Error:", error);

    return res.status(500).json({
      message: "Unable to load public tickets",
      error: error.message,
    });
  }
};

module.exports = {
  getPublicEvent,
  getPublicEventTickets,
};
