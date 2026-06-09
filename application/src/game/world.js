// World layout + tuning constants. Layout is computed from the device screen
// once when a run starts, then shared (read-only) by the game systems.
import { Dimensions } from 'react-native';

export const LANES = 4;

// Mutable layout, filled by initLayout() before a run begins.
export const LAYOUT = {
  width: 0,
  height: 0,
  roadLeft: 0,
  roadWidth: 0,
  laneWidth: 0,
  carWidth: 0,
  carHeight: 0,
  playerY: 0,
};

export function initLayout() {
  const { width, height } = Dimensions.get('window');
  const roadWidth = Math.min(width * 0.92, 520);
  const laneWidth = roadWidth / LANES;
  const carWidth = laneWidth * 0.64;
  const carHeight = carWidth * 1.7;

  LAYOUT.width = width;
  LAYOUT.height = height;
  LAYOUT.roadWidth = roadWidth;
  LAYOUT.roadLeft = (width - roadWidth) / 2;
  LAYOUT.laneWidth = laneWidth;
  LAYOUT.carWidth = carWidth;
  LAYOUT.carHeight = carHeight;
  LAYOUT.playerY = height - carHeight - 150;
  return LAYOUT;
}

// Left edge (x) of a car centered within the given lane index.
export function laneCarX(lane) {
  const center = LAYOUT.roadLeft + LAYOUT.laneWidth * (lane + 0.5);
  return center - LAYOUT.carWidth / 2;
}

// Gameplay tuning. Speeds are in pixels-per-millisecond.
export const CONFIG = {
  baseSpeed: 0.34, // starting scroll speed
  speedRamp: 5.0e-6, // added per ms elapsed -> reaches ~max around 2 min
  maxSpeed: 0.98, // hard cap on scroll speed

  // All traffic descends (relative to the player) at the SAME fraction of the
  // world speed. Uniform speed is what makes the game fair: rows never catch
  // one another, so spacing is preserved and cars can never overlap. It reads
  // as "you are overtaking slower cars".
  trafficRelSpeed: 0.34,

  // Vertical gap between successive traffic rows, in car-heights. A new row only
  // spawns once the previous one has descended this far, so on-screen density is
  // constant regardless of world speed. Tightens with difficulty.
  gapCarsEasy: 2.4,
  gapCarsHard: 1.5,

  scoreDivisor: 9, // distance px per +1 score point
  warmupMs: 18000, // gentler patterns for the first ~18s
};
