const nodemailer = require("nodemailer");
require("dotenv").config();

// Create a transporter for sending emails
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Verify transporter connection
transporter.verify((error, success) => {
  if (error) {
    console.error("Mailer configuration error:", error);
  } else {
    console.log("✅ Email service ready");
  }
});

module.exports = transporter;
