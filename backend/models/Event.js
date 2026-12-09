
const mongoose = require("mongoose");

const landingSectionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "hero",
        "about",
        "schedule",
        "venue",
        "speakers",
        "faq",
        "gallery",
        "custom",
      ],
      required: true,
    },

    title: {
      type: String,
      default: "",
    },

    content: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    enabled: {
      type: Boolean,
      default: true,
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "Other",
    },

    location: {
      type: String,
      default: "Online",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },

    bannerImage: {
      type: String,
      default: "",
    },

    landingPage: {
      slug: {
        type: String,
        unique: true,
        sparse: true,
        lowercase: true,
      },

      headline: {
        type: String,
        default: "",
      },

      subheading: {
        type: String,
        default: "",
      },

      theme: {
        primaryColor: {
          type: String,
          default: "#2563eb",
        },

        backgroundColor: {
          type: String,
          default: "#ffffff",
        },
      },

      sections: {
        type: [landingSectionSchema],
        default: [],
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Event", eventSchema);
