/**
 * Helplytics — LocalStorage persistence
 */
const KEYS = {
  users: "helplytics_users",
  session: "helplytics_session",
  requests: "helplytics_requests",
  messages: "helplytics_messages",
  notifications: "helplytics_notifications",
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getUsers() {
  return readJson(KEYS.users, []);
}

export function saveUsers(users) {
  writeJson(KEYS.users, users);
}

export function getSession() {
  return readJson(KEYS.session, null);
}

export function setSession(userId) {
  if (userId == null) {
    localStorage.removeItem(KEYS.session);
    return;
  }
  writeJson(KEYS.session, { userId });
}

export function getCurrentUser() {
  const s = getSession();
  if (!s) return null;
  const users = getUsers();
  return users.find((u) => u.id === s.userId) || null;
}

export function registerUser(payload) {
  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
    return { ok: false, error: "Email already registered." };
  }
  const user = {
    id: "u_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8),
    email: payload.email.trim(),
    password: payload.password,
    name: payload.name || "",
    role: payload.role || "both",
    skills: [],
    interests: [],
    location: "",
    trustScore: 10,
    badges: ["Newcomer"],
    contributions: 0,
    helpedCount: 0,
    createdAt: Date.now(),
  };
  users.push(user);
  saveUsers(users);
  setSession(user.id);
  return { ok: true, user };
}

export function loginUser(email, password) {
  const users = getUsers();
  const u = users.find(
    (x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password
  );
  if (!u) return { ok: false, error: "Invalid email or password." };
  setSession(u.id);
  return { ok: true, user: u };
}

export function logout() {
  setSession(null);
}

export function updateUser(userId, patch) {
  const users = getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i === -1) return false;
  users[i] = { ...users[i], ...patch };
  saveUsers(users);
  return true;
}

export function getRequests() {
  return readJson(KEYS.requests, []);
}

export function saveRequests(list) {
  writeJson(KEYS.requests, list);
}

export function addRequest(req) {
  const list = getRequests();
  list.push(req);
  saveRequests(list);
}

export function getRequestById(id) {
  return getRequests().find((r) => r.id === id) || null;
}

export function updateRequest(id, patch) {
  const list = getRequests();
  const i = list.findIndex((r) => r.id === id);
  if (i === -1) return false;
  list[i] = { ...list[i], ...patch };
  saveRequests(list);
  return true;
}

export function getMessages() {
  return readJson(KEYS.messages, []);
}

export function saveMessages(list) {
  writeJson(KEYS.messages, list);
}

export function addMessage(msg) {
  const list = getMessages();
  list.push(msg);
  saveMessages(list);
}

export function getNotifications() {
  return readJson(KEYS.notifications, []);
}

export function saveNotifications(list) {
  writeJson(KEYS.notifications, list);
}

export function addNotification(n) {
  const list = getNotifications();
  list.push(n);
  saveNotifications(list);
}

export function markNotificationRead(id, userId) {
  const list = getNotifications();
  const n = list.find((x) => x.id === id && x.userId === userId);
  if (n) n.read = true;
  saveNotifications(list);
}

export function seedDemoIfEmpty() {
  if (getUsers().length > 0) return;
  const demoId = "u_demo";
  const users = [
    {
      id: demoId,
      email: "demo@helplytics.local",
      password: "demo123",
      name: "Demo User",
      role: "both",
      skills: ["JavaScript", "React", "Teaching"],
      interests: ["Web dev", "Career"],
      location: "Remote",
      trustScore: 42,
      badges: ["Helper", "Problem Solver"],
      contributions: 12,
      helpedCount: 8,
      createdAt: Date.now() - 86400000 * 7,
    },
  ];
  saveUsers(users);
  const requests = [
    {
      id: "r_demo_1",
      title: "Need help understanding async/await",
      description:
        "I'm new to JavaScript and struggling with promises and async functions. Could someone walk me through a simple example?",
      tags: ["javascript", "async", "learning"],
      category: "Development",
      urgency: "medium",
      userId: demoId,
      status: "open",
      helpers: [],
      createdAt: Date.now() - 3600000 * 5,
    },
    {
      id: "r_demo_2",
      title: "Resume review for internship",
      description: "Looking for feedback on my resume before applying to summer internships.",
      tags: ["career", "resume"],
      category: "Career",
      urgency: "low",
      userId: demoId,
      status: "open",
      helpers: [],
      createdAt: Date.now() - 86400000,
    },
  ];
  saveRequests(requests);
}
