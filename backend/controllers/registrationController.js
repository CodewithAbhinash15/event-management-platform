
const RegistrationForm = require("../models/RegistrationForm");
const Event = require("../models/Event");

// Create or update registration form
const saveRegistrationForm = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { title, description, fields } = req.body;

    // Validate fields
    if (!Array.isArray(fields)) {
      return res.status(400).json({
        message: "Fields must be an array",
      });
    }

    // Check event ownership
    const event = await Event.findOne({
      _id: eventId,
      organization: req.organizationId,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    // Check field data
    const allowedTypes = [
      "text",
      "email",
      "phone",
      "number",
      "textarea",
      "select",
      "checkbox",
      "radio",
      "date",
    ];

    const fieldNames = new Set();

    for (const field of fields) {
      if (!field.label || !field.name || !field.type) {
        return res.status(400).json({
          message: "Every field needs label, name and type",
        });
      }

      if (!allowedTypes.includes(field.type)) {
        return res.status(400).json({
          message: `Invalid field type: ${field.type}`,
        });
      }

      if (fieldNames.has(field.name)) {
        return res.status(400).json({
          message: "Field names must be unique",
        });
      }

      fieldNames.add(field.name);

      if (
        ["select", "radio", "checkbox"].includes(field.type) &&
        (!Array.isArray(field.options) || field.options.length === 0)
      ) {
        return res.status(400).json({
          message: `Please provide options for ${field.label}`,
        });
      }
    }

    // Create or update form
    const form = await RegistrationForm.findOneAndUpdate(
      {
        event: eventId,
        organization: req.organizationId,
      },
      {
        title: title || "Event Registration Form",
        description: description || "",
        fields,
        isActive: true,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      message: "Registration form saved successfully",
      form,
    });
  } catch (error) {
    console.error("Save Registration Form Error:", error);

    return res.status(500).json({
      message: "Failed to save registration form",
      error: error.message,
    });
  }
};

// Get organization's registration form
const getRegistrationForm = async (req, res) => {
  try {
    const { eventId } = req.params;

    const form = await RegistrationForm.findOne({
      event: eventId,
      organization: req.organizationId,
    });

    if (!form) {
      return res.status(404).json({
        message: "Registration form not found",
      });
    }

    return res.status(200).json({
      message: "Registration form fetched successfully",
      form,
    });
  } catch (error) {
    console.error("Get Registration Form Error:", error);

    return res.status(500).json({
      message: "Failed to get registration form",
      error: error.message,
    });
  }
};

module.exports = {
  saveRegistrationForm,
  getRegistrationForm,
};
