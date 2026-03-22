const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// 🔹 Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Optional: redirect root to index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// 🧠 In-memory storage
let users = [];
let tasks = [];
let id = 1;

// 📧 EMAIL SETUP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "aswinisaravanan53@gmail.com",
    pass: "fmzz nany gvvk hnav" // 🔹 use Gmail App Password
  }
});

// ===================== AUTH =====================

// SIGNUP
app.post("/signup", (req, res) => {
  const { email, password } = req.body;
  if (users.find(u => u.email === email)) return res.json({ message: "User already exists" });
  users.push({ email, password });
  res.json({ message: "Signup successful" });
});

// LOGIN
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.json({ message: "Invalid credentials" });
  res.json({ message: "Login successful", email });
});

// ===================== TASK =====================

// ADD TASK + SEND EMAIL
app.post("/tasks", (req, res) => {
  const { title, date, email } = req.body;

  if (!email) return res.status(400).json({ message: "Email is required" });

  const newTask = { id: id++, title, date, email };
  tasks.push(newTask);

  // Send email
  transporter.sendMail({
    from: "aswinisaravanan53@gmail.com",
    to: email,
    subject: "📌 New Task Added",
    text: `Task: ${title}\nDate: ${date}`
  }, (err, info) => {
    if (err) console.log("Email error:", err);
    else console.log("Email sent:", info.response);
  });

  res.json(newTask);
});

// GET USER TASKS
app.get("/tasks", (req, res) => {
  const email = req.query.email;
  if (!email) return res.status(400).json({ message: "Email query is required" });
  res.json(tasks.filter(t => t.email === email));
});

// DELETE TASK
app.delete("/tasks/:id", (req, res) => {
  const taskId = parseInt(req.params.id);
  tasks = tasks.filter(t => t.id !== taskId);
  res.json({ message: "Deleted" });
});

// ===================== AI TASK =====================
app.post("/ai-task", (req, res) => {
  let { title } = req.body;
  title = title.toLowerCase().replace(/\s+/g, "");

  const taskMap = [
    { keywords: ["exam", "study"], result: "Subtasks:\n- Study chapters\n- Revise notes\n- Practice questions\n\nPriority: High\nDeadline: 2 days\n" },
    { keywords: ["project", "build", "develop"], result: "Subtasks:\n- Plan design\n- Develop features\n- Test application\n\nPriority: Medium\nDeadline: 5 days\n" },
    { keywords: ["gym", "workout"], result: "Subtasks:\n- Warm up\n- Exercise\n- Cool down\n\nPriority: Low\nDeadline: Daily\n" },
    { keywords: ["interview", "placement"], result: "Subtasks:\n- Practice coding\n- Revise concepts\n- Mock interview\n\nPriority: High\nDeadline: 3 days\n" }
  ];

  let aiResult = "Subtasks:\n- Plan the task\n- Work step by step\n- Review progress\n\nPriority: Medium\nDeadline: 3 days\n";
  for (let task of taskMap) {
    if (task.keywords.some(word => title.includes(word))) aiResult = task.result;
  }

  res.json({ ai: aiResult });
});

// ===================== START SERVER =====================
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));