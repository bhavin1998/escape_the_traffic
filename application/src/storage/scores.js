// Local, offline persistence for the player's best score, name, and recent runs.
import AsyncStorage from '@react-native-async-storage/async-storage';

const K_BEST = '@etr/best';
const K_NAME = '@etr/name';
const K_RUNS = '@etr/runs';

export async function getBest() {
  try {
    const v = await AsyncStorage.getItem(K_BEST);
    return v ? parseInt(v, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

// Returns true if `score` is a new personal best (and persists it).
export async function saveScore(score) {
  let isBest = false;
  try {
    const best = await getBest();
    if (score > best) {
      isBest = true;
      await AsyncStorage.setItem(K_BEST, String(score));
    }
    const raw = await AsyncStorage.getItem(K_RUNS);
    const runs = raw ? JSON.parse(raw) : [];
    runs.unshift({ score, at: Date.now() });
    await AsyncStorage.setItem(K_RUNS, JSON.stringify(runs.slice(0, 10)));
  } catch {
    // best-effort; gameplay never depends on storage succeeding
  }
  return isBest;
}

export async function getRecentRuns() {
  try {
    const raw = await AsyncStorage.getItem(K_RUNS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function getName() {
  try {
    return (await AsyncStorage.getItem(K_NAME)) || '';
  } catch {
    return '';
  }
}

export async function setName(name) {
  try {
    await AsyncStorage.setItem(K_NAME, name);
  } catch {
    // ignore
  }
}
