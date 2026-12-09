
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const Ticket = require("../models/Ticket");

// Get all registrations for an event
const getEventRegistrations = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organizationId,
    });

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const registrations = await Registration.find({
      event: eventId,
      organization: req.organizationId,
    })
      .populate("ticket", "name price")
      .sort({ createdAt: -1 });

    const total = registrations.length;
    const confirmed = registrations.filter(
      (item) => item.status === "confirmed"
    ).length;
    const cancelled = registrations.filter(
      (item) => item.status === "cancelled"
    ).length;

    return res.status(200).json({
      statistics: { total, confirmed, cancelled },
      registrations,
    });
  } catch (error) {
    console.error("Get Registrations Error:", error);
    return res.status(500).json({
      message: "Unable to fetch registrations",
    });
  }
};

// Cancel registration and restore ticket capacity
const cancelRegistration = async (req, res) => {
  try {
    const { eventId, registrationId } = req.params;

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organizationId,
    });

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const registration = await Registration.findOneAndUpdate(
      {
        _id: registrationId,
        event: eventId,
        organization: req.organizationId,
        status: "confirmed",
      },
      { $set: { status: "cancelled" } },
      { new: true }
    );

    if (!registration) {
      return res.status(404).json({
        message: "Confirmed registration not found",
      });
    }

    const ticket = await Ticket.findOneAndUpdate(
      {
        _id: registration.ticket,
        event: eventId,
        organization: req.organizationId,
        sold: { $gt: 0 },
      },
      { $inc: { sold: -1 } },
      { new: true }
    );

    if (!ticket) {
      await Registration.updateOne(
        { _id: registration._id, status: "cancelled" },
        { $set: { status: "confirmed" } }
      );

      return res.status(409).json({
        message: "Unable to restore ticket availability",
      });
    }

    return res.status(200).json({
      message: "Registration cancelled successfully",
      registration,
      ticket,
    });
  } catch (error) {
    console.error("Cancel Registration Error:", error);
    return res.status(500).json({
      message: "Unable to cancel registration",
    });
  }
};

// Escape CSV values safely
const escapeCSV = (value) => {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
};

// Export event participants to CSV
const exportRegistrationsCSV = async (req, res) => {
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

    const registrations = await Registration.find({
      event: eventId,
      organization: req.organizationId,
    })
      .populate("ticket", "name price")
      .sort({ createdAt: -1 });

    const headers = [
      "Registration ID",
      "Participant Name",
      "Email",
      "Phone",
      "Ticket Category",
      "Ticket Price",
      "Status",
      "Registration Date",
    ];

    const rows = registrations.map((registration) => [
      registration._id,
      registration.participantName,
      registration.email,
      registration.phone,
      registration.ticket?.name || registration.ticketType,
      registration.ticket?.price ?? "",
      registration.status,
      registration.createdAt
        ? new Date(registration.createdAt).toLocaleString("en-IN")
        : "",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    // UTF-8 BOM helps Excel display text correctly
    const csvFile = "\uFEFF" + csvContent;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="event-participants.csv"'
    );

    return res.status(200).send(csvFile);
  } catch (error) {
    console.error("CSV Export Error:", error);
    return res.status(500).json({
      message: "Unable to export registrations",
    });
  }
};

module.exports = {
  getEventRegistrations,
  cancelRegistration,
  exportRegistrationsCSV,
};
