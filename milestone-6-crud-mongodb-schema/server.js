require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const resourceRoutes = require("./routes/resources");

const app = express();
const PORT = process.env.PORT || 5002;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/leap_crud_app";

app.use(express.json());
app.use("/api/resources", resourceRoutes);

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected via Mongoose");
    app.listen(PORT, () => console.log(`CRUD API listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
