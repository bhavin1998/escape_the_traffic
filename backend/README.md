# Escape the Traffic — Leaderboard Backend

A tiny, optional Node/Express server that powers the **global** leaderboard.
The game works fully offline without it — scores always save on-device. This
server just lets players compare scores worldwide.

## Run it

```bash
cd backend
npm install
npm start        # http://localhost:4000   (use npm run dev for auto-reload)
```

Data is stored in `backend/data/leaderboard.json` (created automatically). No
database needed.

## Connect the game

In `application/src/config.js` set `LEADERBOARD_URL`:

| Where the game runs        | Use this URL                          |
| -------------------------- | ------------------------------------- |
| Android **emulator**       | `http://10.0.2.2:4000` (default)      |
| Real device (same Wi‑Fi)   | `http://<your-PC-LAN-IP>:4000`        |
| Deployed server            | your public `https://…` URL           |
| Disable global board       | `''` (empty string)                   |

> Real devices block plain `http` by default. For a quick LAN test the app's
> debug build allows cleartext; for a production release point `LEADERBOARD_URL`
> at an `https://` endpoint.

## API

| Method | Path                     | Body                | Response                       |
| ------ | ------------------------ | ------------------- | ------------------------------ |
| GET    | `/health`                | —                   | `{ ok: true }`                 |
| GET    | `/leaderboard?limit=20`  | —                   | `{ entries: [{name, score}] }` |
| POST   | `/score`                 | `{ name, score }`   | `{ ok: true, rank }`           |
