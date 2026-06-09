// Minimal global leaderboard for "Escape the Traffic".
// File-backed JSON store — no database required. The mobile game is fully
// playable offline; this server only powers the optional global board.
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 4000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'leaderboard.json');
const MAX_ENTRIES = 100;

function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function save(entries) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2));
}

let board = load();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

// GET /leaderboard?limit=20
app.get('/leaderboard', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, MAX_ENTRIES);
  res.json({ entries: board.slice(0, limit) });
});

// POST /score  { name, score }
app.post('/score', (req, res) => {
  const name = String(req.body?.name || 'Player').slice(0, 16).trim() || 'Player';
  const score = Math.max(0, Math.floor(Number(req.body?.score) || 0));

  board.push({ name, score, at: Date.now() });
  board.sort((a, b) => b.score - a.score);
  board = board.slice(0, MAX_ENTRIES);
  save(board);

  const rank = board.findIndex((e) => e.name === name && e.score === score) + 1;
  res.json({ ok: true, rank });
});

app.listen(PORT, () => {
  console.log(`🏁 Escape the Traffic leaderboard running on http://localhost:${PORT}`);
  console.log('   Android emulator reaches this at http://10.0.2.2:' + PORT);
});
