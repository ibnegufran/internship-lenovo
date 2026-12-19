const Resource = require("../models/Resource");

async function listResources(req, res) {
  try {
    const filter = {};
    if (req.query.subject) filter.subject = req.query.subject;
    const items = await Resource.find(filter).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function createResource(req, res) {
  try {
    const item = await Resource.create(req.body);
    return res.status(201).json(item);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

async function updateResource(req, res) {
  try {
    const updated = await Resource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: "Resource not found" });
    return res.json(updated);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

async function deleteResource(req, res) {
  try {
    const deleted = await Resource.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Resource not found" });
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

module.exports = {
  listResources,
  createResource,
  updateResource,
  deleteResource,
};
