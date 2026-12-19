const express = require("express");

const router = express.Router();

// Fallback in-memory notes if MongoDB isn't running locally yet
const memoryNotes = [
  { id: "1", title: "Express Middleware", topic: "Backend", createdAt: new Date().toISOString() },
  { id: "2", title: "MongoDB Collections", topic: "Database", createdAt: new Date().toISOString() },
];

router.get("/", async (req, res) => {
  try {
    if (req.db) {
      const notes = await req.db.collection("notes").find({}).toArray();
      return res.json({ source: "mongodb", data: notes });
    }
    return res.json({ source: "memory", data: memoryNotes });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch notes" });
  }
});

router.post("/", async (req, res) => {
  const { title, topic } = req.body;
  if (!title || !topic) {
    return res.status(400).json({ error: "Both title and topic are required" });
  }

  const note = {
    title: title.trim(),
    topic: topic.trim(),
    createdAt: new Date().toISOString(),
  };

  try {
    if (req.db) {
      const result = await req.db.collection("notes").insertOne(note);
      return res.status(201).json({ ...note, _id: result.insertedId });
    }
    const created = { id: String(Date.now()), ...note };
    memoryNotes.push(created);
    return res.status(201).json(created);
  } catch (error) {
    return res.status(500).json({ error: "Failed to save note" });
  }
});

module.exports = router;
