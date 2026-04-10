require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const studentRoutes = require("./routes/studentRoutes");
const companyRoutes = require("./routes/companyRoutes");

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/api/students", studentRoutes);
app.use("/api/companies", companyRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).send("Job Fair Backend Running 🚀");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});