const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const app = express();
const PORT = process.env.PORT || 3000;

const DB_PATH = path.join(__dirname, "data", "loyalty.db");
const WORKSHOPS_PATH = path.join(__dirname, "data", "workshops.json");

app.use(cors());
app.use(express.json());
const clientDist = path.join(__dirname, "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
} else {
  app.use(express.static(__dirname));
}

// --- Database setup ---
function getDb() {
  return new Database(DB_PATH);
}

function initDb() {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS partners (
      email TEXT PRIMARY KEY,
      display_name TEXT,
      pin TEXT NOT NULL,
      points INTEGER DEFAULT 0,
      lifetime_points INTEGER DEFAULT 0,
      created_at TEXT,
      updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      partner_email TEXT NOT NULL,
      workshop_id TEXT NOT NULL,
      workshop_title TEXT NOT NULL,
      date TEXT NOT NULL,
      points INTEGER NOT NULL,
      recorded_at TEXT NOT NULL,
      UNIQUE(partner_email, workshop_id, date)
    );
    CREATE TABLE IF NOT EXISTS redemptions (
      id TEXT PRIMARY KEY,
      partner_email TEXT NOT NULL,
      reward_id TEXT NOT NULL,
      reward_name TEXT NOT NULL,
      cost INTEGER NOT NULL,
      redeemed_at TEXT NOT NULL
    );
  `);

  const count = db.prepare("SELECT COUNT(*) AS n FROM partners").get();
  if (count.n === 0) {
    const demo = [
      ["partner@acme.com", "ACME Partner", "1234"],
      ["events@northbrooks.edu.sg", "North Brooks Secondary", "2468"],
      ["hr@company.com", "Corporate HR Team", "1111"]
    ];
    const now = new Date().toISOString();
    const insert = db.prepare(
      "INSERT INTO partners (email, display_name, pin, points, lifetime_points, created_at, updated_at) VALUES (?, ?, ?, 0, 0, ?, ?)"
    );
    for (const [email, name, pin] of demo) {
      insert.run(email.toLowerCase(), name, pin, now, now);
    }
  }
  db.close();
}

const REWARDS = [
  { id: "reward-1", name: "5% off next workshop booking", description: "Redeem a small discount for your next confirmed Commenhers workshop booking.", cost: 100 },
  { id: "reward-2", name: "Free add-on: sustainability mini-talk", description: "Add a short sustainability segment to your next session (subject to scheduling).", cost: 180 },
  { id: "reward-3", name: "1 complimentary seat (public workshop)", description: "Redeem one complimentary seat for a public session (availability applies).", cost: 250 },
  { id: "reward-4", name: "Custom workshop design consult (30 mins)", description: "A consult call to tailor a workshop plan to your audience and goals.", cost: 350 }
];

const FALLBACK_WORKSHOPS = [
  { id: "talk-about-commenhers", type: "talk", title: "About Commenhers", description: "Introductory talk about Commenhers, its mission, and the sustainability context behind its work.", tags: ["about", "brand", "sustainability"], points: 10 },
  { id: "talk-sustainability-in-business", type: "talk", title: "Sustainability in Business", description: "A talk covering sustainability in business and why textile waste reduction matters.", tags: ["sustainability", "business", "textile waste"], points: 15 },
  { id: "talk-entrepreneurial-knowledge-optional", type: "talk", title: "Entrepreneurial knowledge (Optional)", description: "Optional talk segment focused on entrepreneurship fundamentals.", tags: ["entrepreneurship", "optional", "talk"], points: 12 },
  { id: "talk-business-model-canvas-optional", type: "talk", title: "Entrepreneurial related activities: Business Model Canvas (Optional)", description: "Optional activity using the Business Model Canvas framework.", tags: ["business model canvas", "optional", "activity"], points: 18 },
  { id: "workshop-pouch-upcycling", type: "workshop", title: "Pouch Upcycling", description: "Upcycling pouch workshop that includes sustainability coverage and sewing fundamentals.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Basic Hand Sewing", "Basic Machine Sewing", "Pouch Upcycling"], tags: ["pouch", "hand sewing", "machine sewing"], points: 35 },
  { id: "workshop-pouch-upcycling-template-zippers", type: "workshop", title: "Pouch Upcycling (Template & Zippers)", description: "Pouch upcycling with templates and zippers; includes sustainability coverage and sewing fundamentals.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Basic Hand Sewing", "Basic Machine Sewing", "Pouch Upcycling (Includes Template & Zippers)"], tags: ["pouch", "template", "zippers"], points: 45 },
  { id: "workshop-tote-bag-upcycling", type: "workshop", title: "Tote bag Upcycling", description: "Upcycling tote bag workshop that includes sustainability coverage and sewing fundamentals.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Basic Hand Sewing", "Basic Machine Sewing", "Tote bag Upcycling"], tags: ["tote bag", "hand sewing", "machine sewing"], points: 40 },
  { id: "workshop-tote-bag-upcycling-template", type: "workshop", title: "Tote Bag Upcycling (Includes Template)", description: "Tote bag upcycling using a template; includes sustainability coverage and sewing fundamentals.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Basic Hand Sewing", "Basic Machine Sewing", "Tote Bag Upcycling (Includes Template)"], tags: ["tote bag", "template", "upcycling"], points: 50 },
  { id: "workshop-fabric-painting-upcycling", type: "workshop", title: "Fabric Painting & Upcycling", description: "Workshop with sustainable fashion coverage plus fabric painting upcycling demo & session.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Upcycling with fabric painting live demo & session"], tags: ["fabric painting", "customisation", "creative"], points: 42 },
  { id: "customizable-workshop-talk", type: "custom", title: "Customizable Workshop/Talk", description: "Tailored workshops for different durations and audience sizes, designed around textile waste management and hands-on learning.", tags: ["custom", "tailored", "flexible"], points: 30 }
];

function loadWorkshops() {
  try {
    const raw = fs.readFileSync(WORKSHOPS_PATH, "utf8");
    const data = JSON.parse(raw);
    const list = data.workshops || [];
    if (Array.isArray(list) && list.length > 0) return list;
  } catch (err) {
    console.warn("Could not load data/workshops.json, using fallback:", err.message);
  }
  return FALLBACK_WORKSHOPS;
}

// --- API ---

app.get("/api/workshops", (req, res) => {
  const workshops = loadWorkshops();
  res.json(Array.isArray(workshops) ? workshops : FALLBACK_WORKSHOPS);
});

app.post("/api/login", (req, res) => {
  const { email, pin } = req.body || {};
  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized || !pin) {
    return res.status(400).json({ ok: false, error: "Email and PIN required" });
  }
  const db = getDb();
  const row = db.prepare("SELECT email, display_name, pin FROM partners WHERE email = ?").get(normalized);
  db.close();
  if (!row || row.pin !== String(pin)) {
    return res.status(401).json({ ok: false, error: "Invalid email or PIN" });
  }
  res.json({ ok: true, email: row.email, displayName: row.display_name });
});

app.get("/api/partners/:email", (req, res) => {
  const email = req.params.email?.toLowerCase();
  if (!email) return res.status(400).json({ error: "Email required" });
  const db = getDb();
  const partner = db.prepare("SELECT email, display_name AS displayName, points, lifetime_points AS lifetimePoints FROM partners WHERE email = ?").get(email);
  if (!partner) {
    db.close();
    return res.status(404).json({ error: "Partner not found" });
  }
  const attendance = db.prepare(
    "SELECT id, workshop_id AS workshopId, workshop_title AS workshopTitle, date, points, recorded_at AS recordedAt FROM attendance WHERE partner_email = ? ORDER BY recorded_at DESC"
  ).all(email);
  const redemptions = db.prepare(
    "SELECT id, reward_id AS rewardId, reward_name AS rewardName, cost, redeemed_at AS redeemedAt FROM redemptions WHERE partner_email = ? ORDER BY redeemed_at DESC"
  ).all(email);
  db.close();
  res.json({
    email: partner.email,
    displayName: partner.displayName,
    points: partner.points,
    lifetimePoints: partner.lifetimePoints || 0,
    attendance,
    redemptions
  });
});

app.post("/api/attendance", (req, res) => {
  const { email, workshopId, date } = req.body || {};
  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized || !workshopId || !date) {
    return res.status(400).json({ ok: false, error: "Email, workshopId and date required" });
  }
  const workshops = loadWorkshops();
  const workshop = workshops.find((w) => w.id === workshopId);
  if (!workshop) return res.status(400).json({ ok: false, error: "Workshop not found" });
  const dateStr = String(date).slice(0, 10);

  const db = getDb();
  const existing = db.prepare(
    "SELECT 1 FROM attendance WHERE partner_email = ? AND workshop_id = ? AND date = ?"
  ).get(normalized, workshopId, dateStr);
  if (existing) {
    db.close();
    return res.status(400).json({ ok: false, error: "Attendance already recorded for this workshop on that date" });
  }

  const id = require("crypto").randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    "INSERT INTO attendance (id, partner_email, workshop_id, workshop_title, date, points, recorded_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, normalized, workshopId, workshop.title, dateStr, workshop.points, now);

  db.prepare(
    "UPDATE partners SET points = points + ?, lifetime_points = lifetime_points + ?, updated_at = ? WHERE email = ?"
  ).run(workshop.points, workshop.points, now, normalized);
  db.close();

  res.json({ ok: true, points: workshop.points, message: `Recorded attendance. +${workshop.points} points.` });
});

app.post("/api/redeem", (req, res) => {
  const { email, rewardId } = req.body || {};
  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized || !rewardId) {
    return res.status(400).json({ ok: false, error: "Email and rewardId required" });
  }
  const reward = REWARDS.find((r) => r.id === rewardId);
  if (!reward) return res.status(400).json({ ok: false, error: "Reward not found" });

  const db = getDb();
  const partner = db.prepare("SELECT points FROM partners WHERE email = ?").get(normalized);
  if (!partner) {
    db.close();
    return res.status(404).json({ ok: false, error: "Partner not found" });
  }
  if (partner.points < reward.cost) {
    db.close();
    return res.status(400).json({ ok: false, error: "Not enough points" });
  }

  const id = require("crypto").randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    "INSERT INTO redemptions (id, partner_email, reward_id, reward_name, cost, redeemed_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, normalized, reward.id, reward.name, reward.cost, now);
  db.prepare("UPDATE partners SET points = points - ?, updated_at = ? WHERE email = ?").run(reward.cost, now, normalized);
  db.close();

  res.json({ ok: true, remainingPoints: partner.points - reward.cost });
});

app.post("/api/reset/:email", (req, res) => {
  const email = req.params.email?.toLowerCase();
  if (!email) return res.status(400).json({ error: "Email required" });
  const db = getDb();
  db.prepare("DELETE FROM attendance WHERE partner_email = ?").run(email);
  db.prepare("DELETE FROM redemptions WHERE partner_email = ?").run(email);
  db.prepare("UPDATE partners SET points = 0, lifetime_points = 0, updated_at = ? WHERE email = ?").run(new Date().toISOString(), email);
  db.close();
  res.json({ ok: true });
});

app.get("/api/export/:email", (req, res) => {
  const email = req.params.email?.toLowerCase();
  if (!email) return res.status(400).json({ error: "Email required" });
  const db = getDb();
  const partner = db.prepare("SELECT email, display_name, points, lifetime_points FROM partners WHERE email = ?").get(email);
  if (!partner) {
    db.close();
    return res.status(404).json({ error: "Partner not found" });
  }
  const attendance = db.prepare("SELECT * FROM attendance WHERE partner_email = ? ORDER BY recorded_at DESC").all(email);
  const redemptions = db.prepare("SELECT * FROM redemptions WHERE partner_email = ? ORDER BY redeemed_at DESC").all(email);
  db.close();
  res.json({
    partner: { email: partner.email, displayName: partner.display_name },
    points: partner.points,
    lifetimePoints: partner.lifetime_points,
    attendance: attendance.map((a) => ({
      id: a.id,
      workshopId: a.workshop_id,
      workshopTitle: a.workshop_title,
      date: a.date,
      points: a.points,
      recordedAt: a.recorded_at
    })),
    redemptions: redemptions.map((r) => ({
      id: r.id,
      rewardId: r.reward_id,
      rewardName: r.reward_name,
      cost: r.cost,
      redeemedAt: r.redeemed_at
    })),
    exportedAt: new Date().toISOString()
  });
});

app.get("/api/rewards", (req, res) => {
  res.json(REWARDS);
});

if (fs.existsSync(clientDist)) {
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// --- Start ---
try {
  initDb();
} catch (e) {
  console.error("DB init error:", e.message);
}

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`Commenhers Loyalty server running at http://localhost:${port}`);
  });
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use. Trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      throw err;
    }
  });
}

startServer(PORT);
