import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import NodeCache from "node-cache";

// Routes
import countryRoutes from "./routes/country.js";
import cityRoutes from "./routes/city.js";
import newsRoutes from "./routes/news.js";
import weatherRoutes from "./routes/weather.js";
import webcamRoutes from "./routes/webcams.js";
import eventsRoutes from "./routes/events.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Global cache instance (TTL: 5 min default)
export const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// ── Middleware ─────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false,
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || ["http://localhost:5173", "http://localhost:3000"],
  methods: ["GET"],
  optionsSuccessStatus: 200,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Global rate limiter
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api", globalLimiter);

// Per-route tighter limiter for expensive calls
export const tightLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: "Rate limit exceeded for this endpoint." },
});

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} → ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// ── Routes ─────────────────────────────────────
app.use("/api/country", countryRoutes);
app.use("/api/city", cityRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/webcams", webcamRoutes);
app.use("/api/events", eventsRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "operational",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    cache: {
      keys: cache.keys().length,
      hits: cache.getStats().hits,
      misses: cache.getStats().misses,
    },
  });
});

// ── Error handler ──────────────────────────────
app.use((err, req, res, next) => {
  console.error("[ERROR]", err.message, err.stack);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    code: err.code || "UNKNOWN_ERROR",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found", path: req.path });
});

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║    WorldScope API Server v1.0.0      ║
  ║    Port: ${PORT}                        ║
  ║    Mode: ${process.env.NODE_ENV || "development"}                 ║
  ╚══════════════════════════════════════╝
  `);
});

export default app;
