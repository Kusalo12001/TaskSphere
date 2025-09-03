import { toast } from "/js/utils.js";

const state = {
  page: 1,
  limit: 20,
  q: "",
  status: "",
  priority: "",
  category: "",
  sortBy: "createdAt",
  order: "desc",
};

async function getJSON(url) {
  const res = await fetch(url, { credentials: "include" });
  if (res.status === 401) location.href = "/login";
  return res.json();
}
async function send(method, url, data) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });
  if (res.status === 401) location.href = "/login";
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Request failed");
  return json;
}

async function ensureUser() {
  const { user } = await getJSON("/api/auth/me");
  if (!user) location.href = "/login";
  const uEl = document.getElementById("userName");
  if (uEl) uEl.textContent = user.name || user.email;
}

function qs(params) {
  const p = new URLSearchParams(params);
  return "?" + p.toString();
}

async function loadTasks() {
  const data = await getJSON("/api/tasks" + qs(state));
  renderTasks(data);

  if (Array.isArray(data)) {
    const pending = data.filter((t) => t.status === "Pending").length;
    const completed = data.filter((t) => t.status === "Completed").length;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("completedCount").textContent = completed;
  }
}

function renderTasks(items) {
  const ul = document.getElementById("taskList");
  ul.innerHTML = "";
  if (!Array.isArray(items) || !items.length) {
    ul.innerHTML =
      '<li class="muted">No tasks found. Add your first task!</li>';
    return;
  }
  for (const t of items) {
    const li = document.createElement("li");
    li.className = "task";
    const tags = (t.tags || [])
      .map((tag) => `<span class="badge">${tag}</span>`)
      .join(" ");
    li.innerHTML = `
      <div class="row">
        <strong>${t.title}</strong>
        <div>
          <span class="badge ${String(t.priority || "").toLowerCase()}">${
      t.priority || ""
    }</span>
          <span class="badge ${String(t.status || "").toLowerCase()}">${
      t.status || ""
    }</span>
          
          ${
            t.dueDate
              ? `<span class="badge due">${new Date(
                  t.dueDate
                ).toLocaleDateString()}</span>`
              : ""
          }
        </div>
      </div>
      <div class="row">
        <small class="muted">${t.description || ""}</small>
        <div class="row" style="gap:.5rem; padding-top:1rem">
          <button data-action="complete" data-id="${t._id}" ${
      t.status === "Completed" ? "disabled" : ""
    }>Complete</button>
          <button data-action="edit" data-id="${
            t._id
          }" class="secondary">Edit</button>
          <button data-action="delete" data-id="${
            t._id
          }" class="secondary">Delete</button>
        </div>
      </div>
      <div>${tags}</div>
    `;
    ul.appendChild(li);
  }
}

function readTaskForm(form) {
  const obj = Object.fromEntries(new FormData(form).entries());
  if (!obj.dueDate) delete obj.dueDate;
  if (obj.tags)
    obj.tags = obj.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  return obj;
}

async function populateEdit(id) {
  const t = await getJSON("/api/tasks/" + id);
  const f = document.getElementById("taskForm");
  f.id.value = t._id;
  f.title.value = t.title || "";
  f.description.value = t.description || "";
  f.dueDate.value = t.dueDate
    ? new Date(t.dueDate).toISOString().slice(0, 10)
    : "";
  f.priority.value = t.priority || "Medium";
  f.status.value = t.status || "Pending";

  document.getElementById("formTitle").textContent = "Edit Task";
  document.getElementById("cancelEdit").hidden = false;
}

function resetForm() {
  const f = document.getElementById("taskForm");
  f.reset();
  f.id.value = "";
  document.getElementById("formTitle").textContent = "Add Task";
  document.getElementById("cancelEdit").hidden = true;
}

document.getElementById("taskList").addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  try {
    if (action === "delete") {
      await send("DELETE", "/api/tasks/" + id);
      toast("Task deleted", "success");
    } else if (action === "edit") {
      await populateEdit(id);
      return;
    } else if (action === "complete") {
      await send("POST", `/api/tasks/${id}/complete`);
      toast("Marked completed", "success");
    }
    await loadTasks();
  } catch (err) {
    toast(err.message, "error");
  }
});

document.getElementById("taskForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = readTaskForm(form);
  try {
    if (form.id.value) {
      await send("PUT", "/api/tasks/" + form.id.value, data);
      toast("Task updated", "success");
    } else {
      await send("POST", "/api/tasks", data);
      toast("Task created", "success");
    }
    resetForm();
    await loadTasks();
  } catch (err) {
    toast(err.message, "error");
  }
});

document.getElementById("cancelEdit").addEventListener("click", resetForm);

document.getElementById("logoutBtn").addEventListener("click", async () => {
  await send("POST", "/api/auth/logout");
  location.href = "/login";
});

document.getElementById("prevPage").addEventListener("click", () => {
  state.page = Math.max(1, state.page - 1);
  loadTasks();
});
document.getElementById("nextPage").addEventListener("click", () => {
  state.page += 1;
  loadTasks();
});

(async function init() {
  await ensureUser();
  await loadTasks();
})();

document.getElementById("applyFilters").addEventListener("click", () => {
  state.q = document.getElementById("searchInput").value.trim();
  state.status = document.getElementById("statusFilter").value;
  state.priority = document.getElementById("priorityFilter").value;

  state.page = 1;
  loadTasks();
});

// Apply Filters
document.getElementById("applyFilters").addEventListener("click", () => {
  state.q = document.getElementById("searchInput").value.trim();
  state.status = document.getElementById("statusFilter").value;
  state.priority = document.getElementById("priorityFilter").value;

  state.page = 1;
  loadTasks(); // reload from API with filters applied
});

// Clear Filters
document.getElementById("clearFilters").addEventListener("click", () => {
  document.getElementById("searchInput").value = "";
  document.getElementById("statusFilter").value = "";
  document.getElementById("priorityFilter").value = "";

  state.q = "";
  state.status = "";
  state.priority = "";
  state.dueDate = "";
  state.page = 1;

  loadTasks(); // reload with all tasks
});

// Logout handling
function bindLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      // Clear auth tokens
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");

      // Redirect to login page
      window.location.href = "/login.html";
    };
  }
}

// Run once when page loads
bindLogout();
