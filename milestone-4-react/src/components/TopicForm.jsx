import { useState } from "react";

export default function TopicForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Components");

  function handleSubmit(e) {
    e.preventDefault();
    const cleaned = title.trim();
    if (!cleaned) return;
    onAdd({ title: cleaned, category });
    setTitle("");
  }

  return (
    <form className="topic-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a React concept to practice..."
        required
      />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="Components">Components</option>
        <option value="Hooks">Hooks</option>
        <option value="State">State</option>
      </select>
      <button type="submit">Add</button>
    </form>
  );
}
