import express from "express";
import cors from "cors";
import cron from "node-cron";
import dotenv from "dotenv";
import { getStats, refreshAllStats } from "./services/cache.js";
import { fetchGitHubContributions } from "./services/github.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({ origin: "*" }));
app.use(express.json());

// Normalize duplicate slashes in request URL (e.g. //api/stats -> /api/stats)
app.use((req, _res, next) => {
  if (req.url.includes("//")) {
    req.url = req.url.replace(/\/+/g, "/");
  }
  next();
});

// Root welcome endpoint
app.get("/", (_req, res) => {
  res.json({
    service: "portfolio-stats-api",
    status: "active",
    endpoints: {
      stats: "/api/stats",
      githubContributions: "/api/github/contributions?y=last",
      health: "/api/health",
    },
  });
});

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "portfolio-stats-api",
    timestamp: new Date().toISOString(),
  });
});

// All stats endpoint
app.get("/api/stats", async (req, res) => {
  try {
    const shouldRefresh = req.query.refresh === "true";
    if (shouldRefresh) {
      const freshStats = await refreshAllStats();
      return res.json(freshStats);
    }
    const stats = getStats();
    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to retrieve stats", message: err.message });
  }
});

// Single platform stats endpoint
app.get("/api/stats/:platform", (req, res) => {
  const platform = req.params.platform.toLowerCase();
  const stats = getStats();

  if (platform === "leetcode") {
    return res.json(stats.leetcode);
  }
  if (platform === "codechef") {
    return res.json(stats.codechef);
  }
  if (platform === "codeforces") {
    return res.json(stats.codeforces);
  }

  res.status(404).json({ error: `Platform '${platform}' not found. Supported: leetcode, codechef, codeforces.` });
});

// Manual refresh trigger
app.post("/api/stats/refresh", async (_req, res) => {
  try {
    const updated = await refreshAllStats();
    res.json({ success: true, stats: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Live GitHub contributions endpoint (2-minute in-memory cache; ?refresh=true bypasses)
app.get("/api/github/contributions", async (req, res) => {
  try {
    const username =
      typeof req.query.username === "string" && req.query.username.trim()
        ? req.query.username.trim()
        : process.env.GITHUB_USERNAME || "abhinavv016";
    const year = typeof req.query.y === "string" ? req.query.y : "last";
    const forceRefresh = req.query.refresh === "true";

    const data = await fetchGitHubContributions(username, year, forceRefresh);
    res.set("Cache-Control", forceRefresh ? "no-store" : "public, max-age=120");
    res.json(data);
  } catch (err: any) {
    res.status(502).json({
      error: "Failed to fetch GitHub contributions",
      message: err.message,
    });
  }
});

// Background cron scheduler: runs every 15 minutes
cron.schedule("*/15 * * * *", () => {
  console.log("[Scheduler] ⏰ Cron triggered: Updating coding profile stats...");
  refreshAllStats().catch((err) => {
    console.error("[Scheduler] Error during scheduled refresh:", err.message);
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Portfolio backend server running at http://localhost:${PORT}`);
  console.log(`📊 Live stats endpoint: http://localhost:${PORT}/api/stats`);

  // Initial fetch on server start (non-blocking)
  refreshAllStats().catch((err) => {
    console.error("[Startup] Initial stats fetch error:", err.message);
  });
});
