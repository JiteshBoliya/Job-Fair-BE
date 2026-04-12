const express = require("express");
const router = express.Router();
const db = require("../config/firebase");
const upload = require("../middlewares/uploadResume");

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

    if (!enrollmentNo || !fullName || !email) {
      return res.status(400).json({
        message: "Enrollment No, Full Name and Email are required"
      });
    }

    // 🔍 Check if student already exists
    const snapshot = await db.collection("students")
      .where("email", "==", email)
      .get();

    if (!snapshot.empty) {
      return res.status(400).json({
        message: "Student already exists with this email"
      });
    }

    let resumeUrl = null;
    if (req.file) {
      resumeUrl = req.file.path;
    } else {
      return res.status(400).json({
        message: "Resume is required"
      });
    }

    let techArray = [];
    if (interestedTechnologies) {
      try {
        techArray = JSON.parse(interestedTechnologies);
      } catch {
        techArray = [];
      }
    }

    const studentData = {
      enrollmentNo,
      fullName,
      email,
      course,
      collegeName,
      universityName,
      contactNumber,
      interestedTechnologies: techArray,
      resumeUrl,
      createdAt: new Date()
    };

    // ✅ Save to Firestore
    const docRef = await db.collection("students").add(studentData);

    res.status(201).json({
      message: "Student registered successfully",
      id: docRef.id,
      data: studentData
    });

  } catch (error) {
    console.error("Error registering student:", error);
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

// Get student by ID
router.get("/get-student/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await db.collection("students").doc(id).get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json({
      id: doc.id,
      ...doc.data()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;