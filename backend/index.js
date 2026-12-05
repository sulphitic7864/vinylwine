import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir } from "node:fs/promises";
import pool from "./config/db.config.js";
import adminRoutes from "./routes/admin.router.js";
import publicRoutes from "./routes/public.router.js";
import { initializeDatabase } from "./services/database.service.js";

const app = express();
const port = Number(process.env.PORT || 8080);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDirectory = path.join(__dirname, "uploads");
const allowedOrigins = new Set(
  (process.env.FRONTEND_ORIGINS || "http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.set("trust proxy", Number(process.env.TRUST_PROXY || 0));
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadDirectory, { maxAge: "1d", immutable: true }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/public", publicRoutes);
app.use("/api/admin", adminRoutes);
app.use((error, _req, res, _next) => {
  if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "That item already exists." });
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE" ? "The uploaded image exceeds the file size limit." : error.message;
    return res.status(400).json({ error: message });
  }
  if (error.message === "Only JPG, PNG, and WebP images are supported.") return res.status(400).json({ error: error.message });
  if (error.message === "Origin is not allowed by CORS") return res.status(403).json({ error: error.message });
  console.error(error);
  res.status(500).json({ error: "The server could not complete this request." });
});

async function start() {
  await mkdir(uploadDirectory, { recursive: true });
  await initializeDatabase();
  await pool.query("SELECT 1");
  app.listen(port, () => console.log(`Vinyl Wine API listening on port ${port}`));
}

start().catch((error) => {
  console.error("API startup failed:", error.message);
  process.exitCode = 1;
});
