export default function TopicCard({ topic, onToggle, onDelete }) {
  return (
    <article className={`topic-card ${topic.done ? "done" : ""}`}>
      <div>
        <span className="pill">{topic.category}</span>
        <h3>{topic.title}</h3>
      </div>
      <div className="card-actions">
        <button type="button" onClick={() => onToggle(topic.id)}>
          {topic.done ? "Reopen" : "Mark Done"}
        </button>
        <button type="button" className="danger" onClick={() => onDelete(topic.id)}>
          Delete
        </button>
      </div>
    </article>
  );
}
