// Tiny Express server that serves the static demo frontend
import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const app = express();
const port = process.env.PORT || 8080;

// Resolve __dirname in ESM so Express can find the public folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Serve everything inside /public as-is
app.use(express.static(join(__dirname, "public")));

// Simple endpoint so docker logs show the server is alive
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`Frontend available on port ${port}`);
});
