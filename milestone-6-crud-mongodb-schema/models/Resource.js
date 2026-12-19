const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 140,
    },
    subject: {
      type: String,
      required: true,
      enum: ["HTML/CSS", "JavaScript", "Node.js", "React", "MongoDB", "Deployment"],
    },
    url: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

resourceSchema.index({ subject: 1, completed: 1 });

module.exports = mongoose.model("Resource", resourceSchema);
