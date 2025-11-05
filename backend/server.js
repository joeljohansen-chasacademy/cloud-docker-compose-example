// Minimal Express backend that talks to Postgres via env-configured connection
import express from "express";
import { Pool } from "pg";

const app = express();
const port = process.env.PORT || 3000;

// Connection details come from Docker Compose environment variables
const pool = new Pool({
  host: process.env.DB_HOST || "db",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "postgres",
});

// Allow the frontend (different origin) to call this API during the demo
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Parse JSON bodies so POST /db can accept a message payload
app.use(express.json());

// Seed helper creates a demo table and message so /db has something to show
const seedDatabase = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      text TEXT UNIQUE NOT NULL
    )
  `);
  await pool.query(
    `INSERT INTO messages (text) VALUES ($1) ON CONFLICT (text) DO NOTHING`,
    ["Hello from Postgres"]
  );
};

// Simple retry so the container waits for Postgres to accept connections
const ensureSeedWithRetry = async (attempts = 10, delayMs = 2000) => {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await seedDatabase();
      console.log("Database ready and seeded");
      return;
    } catch (error) {
      console.error(`Seed attempt ${attempt} failed`, error.message);
      if (attempt === attempts) {
        console.error("Giving up on seeding after repeated failures");
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
};

ensureSeedWithRetry();

// Base endpoint shows the backend container is responding
app.get("/", (_req, res) => {
  res.json({ message: "Hello from backend" });
});

// /db fetches the seeded message from Postgres
app.get("/db", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT text FROM messages ORDER BY id ASC"
    );
    return res.json({ messages: rows.map((row) => row.text) });
  } catch (error) {
    console.error("Database query failed", error);
    return res.status(500).json({ error: "Database not available" });
  }
});

// POST /db lets the demo add a new message to show persistence across restarts
app.post("/db", async (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "Text is required" });
  }

  try {
    const cleaned = text.trim();
    await pool.query(
      `INSERT INTO messages (text) VALUES ($1)
       ON CONFLICT (text) DO NOTHING`,
      [cleaned]
    );
    return res.status(201).json({ message: cleaned });
  } catch (error) {
    console.error("Failed to insert message", error);
    return res.status(500).json({ error: "Could not save message" });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});
