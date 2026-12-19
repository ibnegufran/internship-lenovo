let selectedSubject = "All";
let searchQuery = "";

const resourcesGrid = document.getElementById("resources-grid");
const doubtsList = document.getElementById("doubts-list");
const statResources = document.getElementById("stat-resources");
const statResolved = document.getElementById("stat-resolved");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll("#subject-filters .chip");

const resourceForm = document.getElementById("resource-form");
const doubtForm = document.getElementById("doubt-form");
const aiHintBtn = document.getElementById("ai-hint-btn");
const aiHintBox = document.getElementById("ai-hint-box");

async function loadResources() {
  const params = new URLSearchParams();
  if (selectedSubject !== "All") params.set("subject", selectedSubject);
  if (searchQuery) params.set("q", searchQuery);

  const res = await fetch(`/api/resources?${params.toString()}`);
  const items = await res.json();
  statResources.textContent = String(items.length);

  resourcesGrid.innerHTML = "";
  if (items.length === 0) {
    const msg = document.createElement("p");
    msg.textContent = "No matching study notes yet. Try another filter or share the first one!";
    msg.style.color = "#64748b";
    resourcesGrid.appendChild(msg);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "resource-card";
    card.innerHTML = `
      <div class="card-meta">
        <span class="subject-tag"></span>
        <span class="type-label"></span>
      </div>
      <h3></h3>
      <p></p>
      <div class="card-footer">
        <span class="author-text"></span>
        <div class="card-footer-actions">
          <button type="button" class="upvote-btn">Helpful (${item.upvotes})</button>
          <button type="button" class="delete-btn">Remove</button>
        </div>
      </div>
    `;

    card.querySelector(".subject-tag").textContent = item.subject;
    card.querySelector(".type-label").textContent = item.type;
    card.querySelector("h3").textContent = item.title;
    card.querySelector("p").textContent = item.summary;
    card.querySelector(".author-text").textContent = `Shared by ${item.author}`;

    card.querySelector(".upvote-btn").addEventListener("click", async () => {
      await fetch(`/api/resources/${encodeURIComponent(item.id)}/upvote`, { method: "PATCH" });
      loadResources();
    });

    card.querySelector(".delete-btn").addEventListener("click", async () => {
      await fetch(`/api/resources/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      loadResources();
    });

    resourcesGrid.appendChild(card);
  });
}

async function loadDoubts() {
  const res = await fetch("/api/doubts");
  const doubts = await res.json();
  const solvedCount = doubts.filter((d) => d.resolved).length;
  statResolved.textContent = String(solvedCount);

  doubtsList.innerHTML = "";
  doubts.forEach((doubt) => {
    const box = document.createElement("div");
    box.className = "doubt-item";

    const badge = document.createElement("span");
    badge.className = "subject-tag";
    badge.textContent = `${doubt.subject} • ${doubt.resolved ? "Solved" : "Open"}`;

    const q = document.createElement("strong");
    q.textContent = doubt.question;

    const meta = document.createElement("small");
    meta.style.color = "#64748b";
    meta.textContent = `Asked by ${doubt.askedBy}`;

    box.append(badge, q, meta);

    if (doubt.resolved && doubt.answer) {
      const ans = document.createElement("div");
      ans.className = "doubt-answer";
      ans.textContent = doubt.answer;
      box.appendChild(ans);
    } else {
      const replyRow = document.createElement("div");
      replyRow.className = "reply-row";
      const replyInput = document.createElement("input");
      replyInput.type = "text";
      replyInput.placeholder = "Write a helpful answer...";
      const replyBtn = document.createElement("button");
      replyBtn.type = "button";
      replyBtn.textContent = "Answer";
      replyBtn.addEventListener("click", async () => {
        const answer = replyInput.value.trim();
        if (!answer) return;
        await fetch(`/api/doubts/${encodeURIComponent(doubt.id)}/resolve`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answer }),
        });
        loadDoubts();
      });
      replyRow.append(replyInput, replyBtn);
      box.appendChild(replyRow);
    }

    doubtsList.appendChild(box);
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedSubject = btn.dataset.subject;
    loadResources();
  });
});

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value;
  loadResources();
});

resourceForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById("res-title").value,
    subject: document.getElementById("res-subject").value,
    type: document.getElementById("res-type").value,
    summary: document.getElementById("res-summary").value,
    author: document.getElementById("res-author").value || "Student Contributor",
  };

  const res = await fetch("/api/resources", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    resourceForm.reset();
    document.getElementById("res-author").value = "Ansari Abdul Raheman";
    loadResources();
  }
});

doubtForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const subject = document.getElementById("doubt-subject").value;
  const question = document.getElementById("doubt-question").value;

  const res = await fetch("/api/doubts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subject, question, askedBy: "Ansari Abdul Raheman" }),
  });

  if (res.ok) {
    document.getElementById("doubt-question").value = "";
    loadDoubts();
  }
});

aiHintBtn.addEventListener("click", async () => {
  const subject = document.getElementById("doubt-subject").value;
  const question = document.getElementById("doubt-question").value.trim();
  if (!question) {
    aiHintBox.textContent = "Type your question above first to get a quick study hint.";
    aiHintBox.classList.remove("hidden");
    return;
  }

  const res = await fetch("/api/ai-hint", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subject, question }),
  });
  const data = await res.json();
  aiHintBox.textContent = `Study Hint (${data.source}): ${data.hint}`;
  aiHintBox.classList.remove("hidden");
});

loadResources();
loadDoubts();
