const mongoose = require("mongoose");

// Job Schema (for jobs array)
const jobSchema = new mongoose.Schema({
  jobTitle: {
    type: String,
    required: true,
  },
  vacancies: {
    type: Number,
    required: true,
  },
  minSalary: {
    type: Number,
    required: true,
  },
  jobLocation: {
    type: String,
    required: true,
  },
  eligibilityCriteria: {
    type: String,
  },
  qualification: {
    type: String,
    required: true,
  },
}, { timestamps: true });


// Company Schema
const companySchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  contactPerson: {
    type: String,
    required: true,
  },
  contactNumber: {
    type: String,
    required: true,
  },
  sector: {
    type: String,
    required: true,
  },
  jobs: [jobSchema], // Embedded jobs array
}, { timestamps: true });

module.exports = mongoose.model("Company", companySchema);