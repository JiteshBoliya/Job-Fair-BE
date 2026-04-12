const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  enrollmentNo: {
    type: String,
    required: true,
    unique: true,
  },
  fullName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  course: {
    type: String,
    required: true,
  },
  collegeName: {
    type: String,
    required: true,
  },
  universityName: {
    type: String,
    required: true,
  },
  contactNumber: {
    type: String,
    required: true,
  },
  interestedTechnologies: [
    {
      type: String,
    }
  ],
  resumeUrl: {
    type: String, // Cloudinary URL
    required: true,
  }
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);