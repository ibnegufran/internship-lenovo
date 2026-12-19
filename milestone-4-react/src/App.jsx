import { useState } from "react";
import Header from "./components/Header.jsx";
import TopicForm from "./components/TopicForm.jsx";
import TopicCard from "./components/TopicCard.jsx";

const INITIAL_TOPICS = [
  { id: 1, title: "Pass props down to child components", category: "Components", done: true },
  { id: 2, title: "Manage form inputs with useState", category: "Hooks", done: true },
  { id: 3, title: "Lift shared state to parent App", category: "State", done: false },
];

export default function App() {
  const [topics, setTopics] = useState(INITIAL_TOPICS);
  const [selectedCategory, setSelectedCategory] = useState("All");

  function addTopic({ title, category }) {
    setTopics((prev) => [
      { id: Date.now(), title, category, done: false },
      ...prev,
    ]);
  }

  function toggleTopic(id) {
    setTopics((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }

  function deleteTopic(id) {
    setTopics((prev) => prev.filter((item) => item.id !== id));
  }

  const visibleTopics =
    selectedCategory === "All"
      ? topics
      : topics.filter((item) => item.category === selectedCategory);

  const completedCount = topics.filter((t) => t.done).length;

  return (
    <main className="page">
      <Header total={topics.length} completed={completedCount} />
      <TopicForm onAdd={addTopic} />

      <div className="filter-row">
        {["All", "Components", "Hooks", "State"].map((cat) => (
          <button
            key={cat}
            type="button"
            className={selectedCategory === cat ? "active" : ""}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <section className="cards-list">
        {visibleTopics.map((topic) => (
          <TopicCard
            key={topic.id}
            topic={topic}
            onToggle={toggleTopic}
            onDelete={deleteTopic}
          />
        ))}
      </section>
    </main>
  );
}
