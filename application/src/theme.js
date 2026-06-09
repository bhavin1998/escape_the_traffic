// Central color palette + sizing tokens for "Escape the Traffic".
// Clean, modern, flat "daylight" aesthetic — bright sky, crisp grey road,
// bold high-contrast UI. Pure React Native styling, no image assets.
export const COLORS = {
  // Daytime sky background (top -> bottom).
  bgTop: '#bfe1ff',
  bgMid: '#dcefff',
  bgBottom: '#f0f7ff',

  // Road surface.
  road: '#565c69',
  roadDark: '#474c57',
  roadEdge: '#ffffff',
  laneMark: '#ffffff',
  shoulder: '#cfd6e0',
  grass: '#7fc97f',

  // Player car — bold blue so it always pops against the grey road.
  player: '#2f80ed',
  playerDark: '#1b5fc0',
  glass: '#cfe9ff',

  // UI text (dark, for light surfaces).
  text: '#16233f',
  textDim: '#6b7a99',

  accent: '#ff5b5b', // crash / danger red
  accent2: '#2f80ed', // primary blue highlight
  gold: '#f5a623',

  // Light card / panel surfaces.
  panel: 'rgba(255,255,255,0.97)',
  panelSoft: '#eef3fb',

  // Traffic palette — vivid, readable on grey, and deliberately NOT blue
  // (so traffic is never confused with the player's car).
  trafficColors: [
    '#ff6b6b', '#ffb703', '#fb8500', '#c77dff',
    '#ff5da2', '#06d6a0', '#e9edf5', '#3a3f4b',
  ],
};

export const SHADOW = {
  shadowColor: '#1b2a4a',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.18,
  shadowRadius: 12,
  elevation: 8,
};
