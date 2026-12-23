const task = document.getElementById("task-input");
const form = document.getElementById("task-form");
const priority = document.getElementById("priority");
const list = document.getElementById("task-list");
const load = document.getElementById("load-sample");
const statusEl = document.getElementById("status");
const statsEl = document.getElementById("stats");

let tasks = [];
let taskId = 0;
let currentFilter = "all";

function syncTaskId() {
  const maxId = tasks.reduce(
    (max, t) => (typeof t.id === "number" && t.id > max ? t.id : max),
    -1
  );
  taskId = maxId + 1;
}

function addTask(title, priorityValue) {
  tasks.push({
    id: taskId++,
    title,
    priority: priorityValue,
    done: false
  });
}

function loading() {
  try {
    const parsed = JSON.parse(localStorage.getItem("tasks") ?? "[]");
    tasks = Array.isArray(parsed) ? parsed : [];
  } catch {
    tasks = [];
  }
  syncTaskId();
}

function save() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (err) {
    console.error("error", err);
    if (statusEl) {
      statusEl.textContent = "Could not save changes to local storage.";
    }
  }
}

function render() {
  list.innerHTML = "";

  let filtered = tasks;
  if (currentFilter === "active") {
    filtered = tasks.filter((t) => !t.done);
  } else if (currentFilter === "done") {
    filtered = tasks.filter((t) => t.done);
  }

  if (filtered.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No tasks";
    list.appendChild(li);
  } else {
    filtered.forEach((t) => {
      const li = document.createElement("li");
      li.className = t.done ? "done" : "";
      li.dataset.id = String(t.id);

      const check = document.createElement("button");
      check.type = "button";
      check.className = "check";
      check.dataset.action = "toggle";
      check.setAttribute("aria-label", t.done ? "Mark task as active" : "Mark task as done");
      check.textContent = t.done ? "✓" : "";

      const title = document.createElement("div");
      title.className = "title";
      title.dataset.action = "toggle";
      title.textContent = t.title;

      const badge = document.createElement("span");
      badge.className = `badge ${t.priority}`;
      badge.textContent = t.priority;

      const del = document.createElement("button");
      del.type = "button";
      del.className = "del";
      del.dataset.action = "delete";
      del.setAttribute("aria-label", "Delete task");
      del.textContent = "\u00d7";

      li.appendChild(check);
      li.appendChild(title);
      li.appendChild(badge);
      li.appendChild(del);
      list.appendChild(li);
    });
  }

  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const remaining = total - doneCount;

  if (statsEl) {
    statsEl.textContent = `${doneCount}/${total} done`;
  }
  if (statusEl) {
    statusEl.textContent = `${remaining} task(s) remaining`;
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = task.value.trim();
  if (value === "") return;

  addTask(value, priority.value);
  save();
  render();
  task.value = "";
  task.focus();
});

document.querySelectorAll("#filters button").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter || "all";

    document.querySelectorAll("#filters button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b === btn));
    });

    render();
  });
});

list.addEventListener("click", (e) => {
  const li = e.target.closest("li[data-id]");
  if (!li) return;

  const id = Number(li.dataset.id);

  if (e.target.closest('[data-action="delete"], .del')) {
    tasks = tasks.filter((t) => t.id !== id);
    save();
    render();
    return;
  }

  if (e.target.closest('[data-action="toggle"], .check, .title')) {
    tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    save();
    render();
  }
});

load.addEventListener("click", () => {
  load.disabled = true;

  const sampleTasks = [
    { id: taskId++, title: "مثال: مراجعة المتطلبات", priority: "low", done: false },
    { id: taskId++, title: "مثال: تحديث التنسيق", priority: "medium", done: false },
    { id: taskId++, title: "مثال: إتمام التقرير", priority: "high", done: false }
  ];

  tasks.push(...sampleTasks);
  save();
  render();

  load.disabled = false;
});

loading();
render();