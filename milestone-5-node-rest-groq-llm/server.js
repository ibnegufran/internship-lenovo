require("dotenv").config();
const express = require("express");
const cors = require("cors");
const assistantRoutes = require("./routes/assistant");

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "rest-groq-llm-api" });
});

app.use("/api/assistant", assistantRoutes);

app.listen(PORT, () => {
  console.log(`Groq REST API listening on http://localhost:${PORT}`);
});
