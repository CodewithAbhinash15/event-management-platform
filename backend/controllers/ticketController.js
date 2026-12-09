
const Ticket = require("../models/Ticket");
const Event = require("../models/Event");

// Create ticket category
const createTicket = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { name, description, price, capacity } = req.body;

    if (
      !name ||
      price === undefined ||
      capacity === undefined ||
      !Number.isFinite(Number(price)) ||
      !Number.isInteger(Number(capacity)) ||
      Number(price) < 0 ||
      Number(capacity) < 1
    ) {
      return res.status(400).json({
        message: "Please provide valid name, price and capacity",
      });
    }

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organizationId,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    const ticket = await Ticket.create({
      event: eventId,
      organization: req.organizationId,
      name: name.trim(),
      description: description || "",
      price: Number(price),
      capacity: Number(capacity),
    });

    return res.status(201).json({
      message: "Ticket category created successfully",
      ticket,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This ticket category already exists for this event",
      });
    }

    console.error("Create Ticket Error:", error);

    return res.status(500).json({
      message: "Failed to create ticket",
      error: error.message,
    });
  }
};

// Get organization's event tickets
const getEventTickets = async (req, res) => {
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

    const tickets = await Ticket.find({
      event: eventId,
      organization: req.organizationId,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      totalTickets: tickets.length,
      tickets,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to get tickets",
      error: error.message,
    });
  }
};

// Update ticket category
const updateTicket = async (req, res) => {
  try {
    const { eventId, ticketId } = req.params;
    const { name, description, price, capacity, isActive } = req.body;

    const ticket = await Ticket.findOne({
      _id: ticketId,
      event: eventId,
      organization: req.organizationId,
    });

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Ticket name cannot be empty",
        });
      }
      ticket.name = name.trim();
    }

    if (description !== undefined) {
      ticket.description = description;
    }

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({
          message: "Please provide a valid price",
        });
      }
      ticket.price = Number(price);
    }

    if (capacity !== undefined) {
      if (
        !Number.isInteger(Number(capacity)) ||
        Number(capacity) < ticket.sold
      ) {
        return res.status(400).json({
          message: "Capacity cannot be less than tickets already sold",
        });
      }
      ticket.capacity = Number(capacity);
    }

    if (isActive !== undefined) {
      ticket.isActive = isActive;
    }

    await ticket.save();

    return res.status(200).json({
      message: "Ticket updated successfully",
      ticket,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This ticket category name already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to update ticket",
      error: error.message,
    });
  }
};

module.exports = {
  createTicket,
  getEventTickets,
  updateTicket,
};
