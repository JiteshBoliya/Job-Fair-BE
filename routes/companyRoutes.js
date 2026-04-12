const express = require("express");
const router = express.Router();
const db = require("../config/firebase");

// Register Company with Jobs
router.post("/register-company", async (req, res) => {
  try {
    const {
      companyName,
      email,
      contactPerson,
      contactNumber,
      sector,
      jobs
    } = req.body;

    // Basic validation
    if (!companyName || !email) {
      return res.status(400).json({
        message: "Company Name and Email are required"
      });
    }

    if (!jobs || !Array.isArray(jobs) || jobs.length === 0) {
      return res.status(400).json({
        message: "At least one job is required"
      });
    }

    const companyRef = db.collection("companies").doc();

    await companyRef.set({
      id: companyRef.id,
      companyName,
      email,
      contactPerson,
      contactNumber,
      sector,
      jobs: jobs.map(job => ({
        jobTitle: job.jobTitle,
        vacancies: Number(job.vacancies),
        minSalary: Number(job.minSalary),
        jobLocation: job.jobLocation,
        eligibilityCriteria: job.eligibilityCriteria,
        qualification: job.qualification
      })),
      createdAt: new Date()
    });

    res.status(201).json({
      message: "Company registered successfully",
      id: companyRef.id
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Companies
router.get("/get-companies", async (req, res) => {
  try {
    const snapshot = await db.collection("companies").get();

    const companies = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.status(200).json({
      count: companies.length,
      data: companies
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Company by ID
router.get("/get-company/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await db.collection("companies").doc(id).get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Company not found" });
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