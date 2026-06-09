// Entity factories + initial world state for the game engine.
import { LAYOUT, LANES, CONFIG, laneCarX } from './world';
import { COLORS } from '../theme';
import Road from './renderers/Road';
import { PlayerCar, TrafficCar } from './renderers/Car';

let nextId = 1;

export function makeTrafficCar(lane, y) {
  const color =
    COLORS.trafficColors[Math.floor(Math.random() * COLORS.trafficColors.length)];
  return {
    id: `car_${nextId++}`,
    kind: 'traffic',
    lane,
    x: laneCarX(lane),
    y,
    width: LAYOUT.carWidth,
    height: LAYOUT.carHeight,
    color,
    renderer: TrafficCar,
  };
}

// Build the fresh entity set for a new run. `physics` is a non-rendered entity
// that carries the run's shared state (speed, score, timers, flags).
export function setupEntities() {
  nextId = 1;
  const startLane = Math.floor(LANES / 2);
  const startX = laneCarX(startLane);
  return {
    physics: {
      elapsed: 0,
      speed: CONFIG.baseSpeed,
      distance: 0,
      score: 0,
      // Lane index of the guaranteed-open corridor. It shifts by at most one
      // lane per row (see Spawner), so the safe path is always reachable.
      corridor: startLane,
      stripeOffset: 0,
      dead: false,
    },
    road: { offset: 0, renderer: Road },
    player: {
      kind: 'player',
      x: startX,
      targetX: startX,
      y: LAYOUT.playerY,
      width: LAYOUT.carWidth,
      height: LAYOUT.carHeight,
      color: COLORS.player,
      renderer: PlayerCar,
    },
  };
}
