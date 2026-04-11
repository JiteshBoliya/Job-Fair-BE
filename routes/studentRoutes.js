const express = require("express");
const router = express.Router();
const db = require("../config/firebase");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Store file locally (temp)
const upload = multer({ dest: "uploads/" });

// Register Student
router.post("/register-student", upload.single("resume"), async (req, res) => {
  try {
    const {
      enrollmentNo,
      fullName,
      email,
      course,
      collegeName,
      universityName,
      contactNumber,
      interestedTechnologies
    } = req.body;

    // Validation
    if (!fullName || !email || !enrollmentNo) {
      return res.status(400).json({
        message: "Enrollment No, Full Name and Email are required"
      });
    }

    let resumeUrl = null;

    // If resume uploaded
    if (req.file) {
      const filePath = req.file.path;

      // For now just store local path (can upgrade to Firebase Storage later)
      resumeUrl = filePath;
    }

    const studentRef = db.collection("students").doc();

    await studentRef.set({
      id: studentRef.id,
      enrollmentNo,
      fullName,
      email,
      course,
      collegeName,
      universityName,
      contactNumber,
      interestedTechnologies: interestedTechnologies
        ? JSON.parse(interestedTechnologies)
        : [],
      resume: resumeUrl,
      createdAt: new Date()
    });

    res.status(201).json({
      message: "Student registered successfully",
      id: studentRef.id
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all students
router.get("/get-students", async (req, res) => {
  try {
    const snapshot = await db.collection("students").get();

    const students = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.status(200).json({
      count: students.length,
      data: students
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;