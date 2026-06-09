const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
const PORT = 8081;
const HOST = "127.0.0.1";
const TARGET = "http://127.0.0.1:3001";

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.get("/proxy-health", (req, res) => {
  res.json({
    ok: true,
    message: "Proxy server is running",
    target: TARGET
  });
});

app.use(
  "/",
  createProxyMiddleware({
    target: TARGET,
    changeOrigin: true,
    ws: true,
    logLevel: "debug",
    autoRewrite: true,
    hostRewrite: true,
    protocolRewrite: "http",
    onProxyReq(proxyReq, req) {
      console.log(`[PROXY] ${req.method} ${req.originalUrl} -> ${TARGET}${req.originalUrl}`);
    },
    onError(err, req, res) {
      console.error("PROXY ERROR:", err.message);

      if (!res.headersSent) {
        res.status(502).json({
          ok: false,
          error: "Proxy request failed",
          details: err.message
        });
      }
    }
  })
);

app.listen(PORT, HOST, () => {
  console.log(`Proxy routing http://${HOST}:${PORT} -> ${TARGET}`);
});