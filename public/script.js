const API = "http://localhost:5000/tasks";

// ➕ Add Task
async function addTask() {
  const title = document.getElementById("taskInput").value.trim();
  const date = document.getElementById("taskDate").value; // use input date
  const email = localStorage.getItem("userEmail"); // 🔹 logged-in user

  if (!title) return alert("Enter a task!");
  if (!email) return alert("User not logged in!");

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, date, email })
  });

  document.getElementById("taskInput").value = "";
  document.getElementById("taskDate").value = "";
  loadTasks();
}

// 📥 Load Tasks for logged-in user
async function loadTasks() {
  const email = localStorage.getItem("userEmail");
  if (!email) {
    alert("User not logged in!");
    return;
  }

  const res = await fetch(`${API}?email=${email}`);
  const tasks = await res.json();

  const list = document.getElementById("taskList");
  list.innerHTML = "";

  tasks.forEach(task => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${task.title}</strong><br>
        <small>${task.date}</small>
      </div>
      <button onclick="deleteTask(${task.id})">❌</button>
    `;
    list.appendChild(li);
  });
}

// ❌ Delete Task
async function deleteTask(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadTasks();
}

// 🎨 Priority color helper
function getPriorityColor(text) {
  if (text.includes("High")) return "red";
  if (text.includes("Medium")) return "orange";
  return "green";
}

// 🤖 Get AI Suggestion
async function getAI() {
  const title = document.getElementById("taskInput").value.trim();
  const date = document.getElementById("taskDate").value;
  const email = localStorage.getItem("userEmail"); // 🔹 logged-in user

  if (!title) return alert("Enter a task!");
  if (!email) return alert("User not logged in!");

  // Send AI request
  const res = await fetch("http://localhost:5000/ai-task", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title })
  });
  const data = await res.json();

  // Add task automatically
  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, date, email })
  });

  const color = getPriorityColor(data.ai);

  document.getElementById("aiOutput").innerHTML = `
    <div style="background:#fff; padding:15px; border-radius:10px;">
      <h3>📌 Task: ${title}</h3>
      <p style="color:${color}">
        ${data.ai.replace(/\n/g, "<br>")}
      </p>
    </div>
  `;

  // Refresh task list
  loadTasks();
}

// 🚀 Load tasks on page load
window.addEventListener("DOMContentLoaded", loadTasks);