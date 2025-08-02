
// =================================================================================================================clear

// Cleaned JavaScript: Removed Duplicates, Preserved All Functionality

// ===================== USER SESSION =====================
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// ===================== AUTH =====================
function signup() {
  const fullName = document.getElementById("signup-fullname").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const username = document.getElementById("signup-username").value.trim();
  const password = document.getElementById("signup-password").value.trim();

  if (!fullName || !email || !username || !password) {
    alert("Please fill in all fields.");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];
  if (users.some(user => user.username === username)) {
    alert("Username already exists!");
    return;
  }

  users.push({ fullName, email, username, password });
  localStorage.setItem("users", JSON.stringify(users));
  alert("Signup successful! Please log in.");
  window.location.href = "index.html";
}

function login() {
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value.trim();

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const matchedUser = users.find(user => user.username === username && user.password === password);

  if (!matchedUser) {
    alert("Invalid credentials or user not found. Please sign up.");
    return;
  }

  setCurrentUser(matchedUser);
  alert("Login successful!");
  window.location.href = "dashboard.html";
}

// ===================== TASKS =====================
function getTasksForUser(username) {
  const allTasks = JSON.parse(localStorage.getItem("tasks")) || {};
  return allTasks[username] || [];
}

function saveTasksForUser(username, tasks) {
  const allTasks = JSON.parse(localStorage.getItem("tasks")) || {};
  allTasks[username] = tasks;
  localStorage.setItem("tasks", JSON.stringify(allTasks));
}

function addTask() {
  const user = getCurrentUser();
  if (!user) return alert("Please login first");

  const taskInput = document.getElementById("taskInput").value.trim();
  const dueDate = document.getElementById("dueDate").value;
  const priority = document.getElementById("priority").value;

  if (!taskInput || !dueDate || !priority) {
    alert("Please fill all fields");
    return;
  }

  const task = {
    id: Date.now(),
    text: taskInput,
    dueDate,
    priority,
    completed: false
  };

  const tasks = getTasksForUser(user.username);
  tasks.push(task);
  saveTasksForUser(user.username, tasks);
  displayTasks();
  updateDashboardCounts();
}

function toggleComplete(id) {
  const user = getCurrentUser();
  let tasks = getTasksForUser(user.username);
  tasks = tasks.map(task => {
    if (task.id === id) task.completed = !task.completed;
    return task;
  });
  saveTasksForUser(user.username, tasks);
  displayTasks();
  updateDashboardCounts();
}

function deleteTask(id) {
  const user = getCurrentUser();
  let tasks = getTasksForUser(user.username);
  tasks = tasks.filter(task => task.id !== id);
  saveTasksForUser(user.username, tasks);
  displayTasks();
  updateDashboardCounts();
}

function displayTasks() {
  const user = getCurrentUser();
  if (!user) return;

  const tasks = getTasksForUser(user.username);
  const container = document.getElementById("taskList");
  if (!container) return;
  container.innerHTML = "";

  tasks.forEach(task => {
    const div = document.createElement("div");
    div.className = "task-item" + (task.completed ? " completed" : "");
    div.innerHTML = `
      <span><strong>${task.text}</strong> | Due: ${task.dueDate} | Priority: ${task.priority}</span>
      <div>
        <input type="checkbox" onchange="toggleComplete(${task.id})" ${task.completed ? "checked" : ""} />
        <button onclick="deleteTask(${task.id})">Delete</button>
      </div>
    `;
    container.appendChild(div);
  });
}

// ===================== DASHBOARD =====================
function updateDashboardCounts() {
  const user = getCurrentUser();
  if (!user) return;

  const tasks = getTasksForUser(user.username);
  const today = new Date().toISOString().split("T")[0];

  const completed = tasks.filter(t => t.completed).length;
  const pending = tasks.filter(t => !t.completed && t.dueDate >= today).length;
  const overdue = tasks.filter(t => !t.completed && t.dueDate < today).length;

  if (document.getElementById("completedCount")) document.getElementById("completedCount").textContent = completed;
  if (document.getElementById("pendingCount")) document.getElementById("pendingCount").textContent = pending;
  if (document.getElementById("overdueCount")) document.getElementById("overdueCount").textContent = overdue;
}

// ===================== PROFILE =====================
function displayProfile() {
  const currentUser = getCurrentUser();
  const profile = document.getElementById("profileDetails");
  if (!currentUser || !profile) return;
  profile.innerHTML = `
    <p><strong>Full Name:</strong> ${currentUser.fullName}</p>
    <p><strong>Email:</strong> ${currentUser.email}</p>
    <p><strong>Username:</strong> ${currentUser.username}</p>
    <button onclick="logout()">Logout</button>
  `;
}

// ===================== NOTIFICATIONS =====================
function loadNotifications() {
  const user = getCurrentUser();
  const notificationBox = document.getElementById("notificationBox");
  if (!user || !notificationBox) return;

  const tasks = getTasksForUser(user.username);
  if (!tasks.length) {
    notificationBox.innerHTML = `<p>No tasks yet. Stay productive! ✨</p>`;
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const overdueTasks = tasks.filter(task => !task.completed && task.dueDate < today);
  const pendingTasks = tasks.filter(task => !task.completed && task.dueDate >= today);
  const completedTasks = tasks.filter(task => task.completed);

  let quote = '';
  if (overdueTasks.length > 0) {
    quote = '⏰ Overdue Tasks! "The secret of getting ahead is getting started."';
  } else if (pendingTasks.length > 0) {
    quote = '📝 You have pending tasks! "Success is the sum of small efforts repeated daily."';
  } else if (completedTasks.length === tasks.length) {
    quote = '🎉 All tasks completed! "Well done is better than well said."';
  } else {
    quote = '💡 Stay focused! "The future depends on what you do today."';
  }

  let taskListHTML = '';
  if (overdueTasks.length > 0) {
    taskListHTML = '<ul>' + overdueTasks.map(task =>
      `<li>${task.text} (Due: ${task.dueDate})</li>`).join('') + '</ul>';
  }

  notificationBox.innerHTML = `
    <p>${quote}</p>
    ${taskListHTML}
  `;
}

// ===================== INIT =====================
document.addEventListener("DOMContentLoaded", () => {
  displayTasks();
  updateDashboardCounts();
  displayProfile();
  loadNotifications();
});







