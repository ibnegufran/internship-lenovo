require("dotenv").config();
const express = require("express");
const { connectToDatabase } = require("./db");
const notesRouter = require("./routes/notes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Attach MongoDB handle when available
let db = null;
app.use((req, _res, next) => {
  req.db = db;
  next();
});

app.get("/", (_req, res) => {
  res.json({
    service: "Milestone 3 Express + MongoDB API",
    databaseConnected: Boolean(db),
  });
});

app.use("/api/notes", notesRouter);

async function startServer() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    try {
      db = await connectToDatabase(uri);
    } catch (err) {
      console.warn("MongoDB unavailable, falling back to in-memory store:", err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
