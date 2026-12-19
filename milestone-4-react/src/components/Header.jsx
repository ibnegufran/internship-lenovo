export default function Header({ total, completed }) {
  return (
    <header className="header">
      <div>
        <h1>React Component Planner</h1>
        <p>Splitting UI logic into clean, reusable components</p>
      </div>
      <div className="counter">
        {completed} / {total} completed
      </div>
    </header>
  );
}
