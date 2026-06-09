// Offline-first global leaderboard client. Every call fails gracefully: if the
// device is offline or no backend is configured, the game simply stays local.
import NetInfo from '@react-native-community/netinfo';
import { LEADERBOARD_URL, NET_TIMEOUT_MS } from '../config';

async function isOnline() {
  if (!LEADERBOARD_URL) return false;
  try {
    const state = await NetInfo.fetch();
    return state.isConnected !== false; // treat unknown as online, let fetch decide
  } catch {
    return true;
  }
}

async function request(path, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NET_TIMEOUT_MS);
  try {
    const res = await fetch(`${LEADERBOARD_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// Returns { ok, offline, rank? }.
export async function submitScore(name, score) {
  if (!(await isOnline())) return { ok: false, offline: true };
  try {
    const data = await request('/score', {
      method: 'POST',
      body: JSON.stringify({ name: (name || 'Player').slice(0, 16), score }),
    });
    return { ok: true, offline: false, rank: data.rank };
  } catch {
    return { ok: false, offline: true };
  }
}

// Returns { ok, offline, entries: [{name, score}] }.
export async function fetchTop(limit = 20) {
  if (!(await isOnline())) return { ok: false, offline: true, entries: [] };
  try {
    const data = await request(`/leaderboard?limit=${limit}`, { method: 'GET' });
    return { ok: true, offline: false, entries: data.entries || [] };
  } catch {
    return { ok: false, offline: true, entries: [] };
  }
}
