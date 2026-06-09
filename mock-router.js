const express = require("express");
const path = require("path");

const app = express();
const PORT = 3001;
const HOST = "127.0.0.1";

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

// API routes FIRST
app.get("/api/status", (req, res) => {
  res.json({
    ok: true,
    router: "mock-router",
    status: "online",
    uptime: process.uptime()
  });
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body || {};

  if (username === "admin" && password === "admin") {
    return res.json({
      ok: true,
      message: "Login successful"
    });
  }

  return res.status(401).json({
    ok: false,
    message: "Invalid credentials"
  });
});

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    message: "Mock router is running",
    hostedOn: `http://${HOST}:${PORT}`
  });
});

// Static site AFTER API routes
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Mock router hosting website at http://${HOST}:${PORT}`);
});