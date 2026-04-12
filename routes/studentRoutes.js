const express = require("express");
const router = express.Router();
const db = require("../config/firebase");
const upload = require("../middlewares/uploadResume");
const transporter = require("../config/mailer");
const { generateUniqueCode, generateQRCode } = require("../utils/codeGenerator");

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

    // Generate unique registration code
    const uniqueCode = generateUniqueCode();
    const qrCodeDataUrl = await generateQRCode(uniqueCode);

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
      uniqueCode,
      createdAt: new Date()
    };

    // ✅ Save to Firestore
    const docRef = await db.collection("students").add(studentData);

    // 📧 Send registration email with QR code
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Job Fair Registration - Success ✅",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">Welcome to Job Fair! 🎉</h2>
          <p>Dear <strong>${fullName}</strong>,</p>
          <p>Your registration has been completed successfully!</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>Your Unique Registration Code:</h3>
            <p style="font-size: 24px; font-weight: bold; color: #4CAF50; letter-spacing: 2px;">${uniqueCode}</p>
            
            <div style="text-align: center; margin: 20px 0;">
              <img src="${qrCodeDataUrl}" alt="QR Code" style="width: 200px; height: 200px; border: 2px solid #4CAF50; padding: 10px;" />
              <p style="font-size: 12px; color: #666;">Scan this QR code to verify your registration</p>
            </div>
          </div>

          <div style="background-color: #e8f5e9; padding: 15px; border-left: 4px solid #4CAF50; margin: 20px 0;">
            <h4>Registration Details:</h4>
            <p><strong>Enrollment No:</strong> ${enrollmentNo}</p>
            <p><strong>Course:</strong> ${course}</p>
            <p><strong>College:</strong> ${collegeName}</p>
            <p><strong>University:</strong> ${universityName}</p>
          </div>

          <p>Use this code when interacting with company representatives at the Job Fair.</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            If you didn't register for the Job Fair, please ignore this email.
          </p>
        </div>
      `
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log(`✅ Registration email sent to ${email}`);
    } catch (emailError) {
      console.error("Email sending error:", emailError);
    }

    res.status(201).json({
      message: "Student registered successfully. Email sent with unique code.",
      id: docRef.id,
      uniqueCode,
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