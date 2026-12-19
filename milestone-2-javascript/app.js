const STORAGE_KEY = "leap_js_tasks_v1";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const prioritySelect = document.getElementById("priority-select");
const listEl = document.getElementById("task-list");
const summaryEl = document.getElementById("summary-text");
const filterButtons = document.querySelectorAll(".filter-btn");

let currentFilter = "all";
let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved
      ? JSON.parse(saved)
      : [
          { id: 1, title: "Practice DOM event delegation", priority: "High", done: true },
          { id: 2, title: "Review map, filter, and reduce", priority: "Normal", done: false },
        ];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getFilteredTasks() {
  if (currentFilter === "done") return tasks.filter((t) => t.done);
  if (currentFilter === "pending") return tasks.filter((t) => !t.done);
  return tasks;
}

function render() {
  const visible = getFilteredTasks();
  listEl.innerHTML = "";

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No tasks in this view.";
    empty.style.color = "#6b7280";
    listEl.appendChild(empty);
  } else {
    visible.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item ${task.done ? "done" : ""}`;

      const left = document.createElement("div");
      const titleSpan = document.createElement("span");
      titleSpan.className = "task-title";
      titleSpan.textContent = task.title;

      const badge = document.createElement("span");
      badge.className = `badge ${task.priority === "High" ? "high" : ""}`;
      badge.textContent = task.priority;

      left.append(titleSpan, badge);

      const actions = document.createElement("div");
      actions.className = "task-actions";

      const toggleBtn = document.createElement("button");
      toggleBtn.textContent = task.done ? "Undo" : "Done";
      toggleBtn.addEventListener("click", () => toggleTask(task.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Remove";
      deleteBtn.addEventListener("click", () => removeTask(task.id));

      actions.append(toggleBtn, deleteBtn);
      li.append(left, actions);
      listEl.appendChild(li);
    });
  }

  const completedCount = tasks.filter((t) => t.done).length;
  summaryEl.textContent = `${completedCount}/${tasks.length} completed`;
}

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  saveTasks();
  render();
}

function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    priority: prioritySelect.value,
    done: false,
  });

  input.value = "";
  saveTasks();
  render();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

render();
