
const Event = require("../models/Event");
const RegistrationForm = require("../models/RegistrationForm");
const Registration = require("../models/Registration");
const Ticket = require("../models/Ticket");

const createParticipantRegistration = async (req, res) => {
  let reservedTicket = null;

  try {
    const { slug } = req.params;
    const answers = req.body.answers;

    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return res.status(400).json({
        message: "Please provide registration answers",
      });
    }

    const event = await Event.findOne({
      "landingPage.slug": slug,
      status: "published",
    });

    if (!event) {
      return res.status(404).json({
        message: "Published event not found",
      });
    }

    const form = await RegistrationForm.findOne({
      event: event._id,
      isActive: true,
    });

    if (!form) {
      return res.status(404).json({
        message: "Registration form is not available",
      });
    }

    // Validate custom form fields
    for (const field of form.fields) {
      const value = answers[field.name];

      if (
        field.required &&
        (value === undefined ||
          value === null ||
          value === "" ||
          (Array.isArray(value) && value.length === 0))
      ) {
        return res.status(400).json({
          message: `${field.label} is required`,
        });
      }

      if (value !== undefined && value !== null && value !== "") {
        if (
          ["text", "email", "phone", "textarea", "select", "radio", "date"].includes(field.type) &&
          typeof value !== "string"
        ) {
          return res.status(400).json({
            message: `Invalid value for ${field.label}`,
          });
        }

        if (
          field.type === "number" &&
          (typeof value !== "number" || !Number.isFinite(value))
        ) {
          return res.status(400).json({
            message: `${field.label} must be a valid number`,
          });
        }

        if (
          field.type === "email" &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ) {
          return res.status(400).json({
            message: "Please enter a valid email address",
          });
        }

        if (
          ["select", "radio"].includes(field.type) &&
          !field.options.includes(value)
        ) {
          return res.status(400).json({
            message: `Invalid option selected for ${field.label}`,
          });
        }

        if (
          field.type === "checkbox" &&
          (!Array.isArray(value) ||
            value.some((item) => !field.options.includes(item)))
        ) {
          return res.status(400).json({
            message: `Invalid selection for ${field.label}`,
          });
        }
      }
    }

    // Extract participant details
    const participantName = answers.fullName;
    const email = answers.email;
    const phone = answers.phone;
    const ticketType = answers.ticketType || "General Admission";

    if (
      typeof participantName !== "string" ||
      !participantName.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return res.status(400).json({
        message: "Full name, email and phone are required",
      });
    }

    // Find the selected active ticket
    const ticket = await Ticket.findOne({
      event: event._id,
      organization: event.organization,
      name: ticketType,
      isActive: true,
    });

    if (!ticket) {
      return res.status(400).json({
        message: "Selected ticket category is not available",
      });
    }

    // Reserve one ticket atomically to prevent overselling
    reservedTicket = await Ticket.findOneAndUpdate(
      {
        _id: ticket._id,
        event: event._id,
        isActive: true,
        $expr: { $lt: ["$sold", "$capacity"] },
      },
      {
        $inc: { sold: 1 },
      },
      { new: true }
    );

    if (!reservedTicket) {
      return res.status(409).json({
        message: "Sorry, this ticket category is sold out",
      });
    }

    // Save registration
    const registration = await Registration.create({
      event: event._id,
      organization: event.organization,
      ticket: reservedTicket._id,
      participantName: participantName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      ticketType,
      answers,
    });

    return res.status(201).json({
      message: "Registration successful",
      registration: {
        id: registration._id,
        participantName: registration.participantName,
        email: registration.email,
        ticketType: registration.ticketType,
        status: registration.status,
      },
      ticket: {
        name: reservedTicket.name,
        capacity: reservedTicket.capacity,
        sold: reservedTicket.sold,
        remaining: reservedTicket.capacity - reservedTicket.sold,
      },
    });
  } catch (error) {
    // Release reserved capacity if registration creation fails
    if (reservedTicket) {
      await Ticket.updateOne(
        { _id: reservedTicket._id, sold: { $gt: 0 } },
        { $inc: { sold: -1 } }
      ).catch((rollbackError) => {
        console.error("Ticket capacity rollback failed:", rollbackError);
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: "You are already registered for this event",
      });
    }

    console.error("Participant Registration Error:", error);

    return res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

module.exports = {
  createParticipantRegistration,
};
