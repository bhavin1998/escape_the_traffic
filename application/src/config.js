// Optional online leaderboard endpoint.
//
//  - On the Android emulator, 10.0.2.2 maps to your computer's localhost,
//    so the bundled backend (default port 4000) is reachable out of the box.
//  - On a REAL device, replace this with your machine's LAN IP (e.g.
//    'http://192.168.1.20:4000') or your deployed server URL.
//  - Set to '' (empty string) to disable online sync entirely — the game is
//    fully playable offline regardless; this only controls the global board.
export const LEADERBOARD_URL = 'http://10.0.2.2:4000';

// Network calls give up after this many ms so the UI never hangs offline.
export const NET_TIMEOUT_MS = 4000;
