// Game systems run once per frame by react-native-game-engine, in array order.
// Each receives the entities map plus { time, dispatch, touches } and returns
// the (mutated) entities map.
import { LAYOUT, LANES, CONFIG } from './world';
import { makeTrafficCar } from './entities';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

// 1) STEERING — drag anywhere to steer. Accumulate horizontal finger movement
// into the player's target x; smoothing/clamping happens in Physics.
const Steering = (entities, { touches }) => {
  const player = entities.player;
  if (!player || entities.physics.dead) return entities;
  const moves = touches.filter((t) => t.type === 'move');
  for (let i = 0; i < moves.length; i++) {
    player.targetX += moves[i].delta.pageX;
  }
  return entities;
};

// 2) PHYSICS — advance time, ramp speed, accumulate score, ease the player car
// toward its target x within the road bounds.
const Physics = (entities, { time, dispatch }) => {
  const p = entities.physics;
  if (p.dead) return entities;

  const dt = Math.min(time.delta || 16, 50); // clamp hitches
  p.elapsed += dt;
  p.speed = Math.min(CONFIG.maxSpeed, CONFIG.baseSpeed + p.elapsed * CONFIG.speedRamp);
  p.distance += p.speed * dt;

  const score = Math.floor(p.distance / CONFIG.scoreDivisor);
  if (score !== p.score) {
    p.score = score;
    dispatch({ type: 'score', score, speed: p.speed });
  }

  const player = entities.player;
  if (player) {
    const minX = LAYOUT.roadLeft + 4;
    const maxX = LAYOUT.roadLeft + LAYOUT.roadWidth - player.width - 4;
    player.targetX = clamp(player.targetX, minX, maxX);
    const k = Math.min(1, dt / 80); // exponential-ish ease
    player.x += (player.targetX - player.x) * k;
  }
  return entities;
};

// 3) SPAWNER — inject traffic one row at a time. Spacing is measured in pixels
// (not time) so on-screen density stays constant at any speed. Every row leaves
// the `corridor` lane open, and the corridor only ever shifts by one lane per
// row — so a safe, reachable path always exists. This is what makes the game
// fair: there is never an unavoidable wall.
const Spawner = (entities) => {
  const p = entities.physics;
  if (p.dead) return entities;

  // Difficulty 0..1 over the first two minutes; tightens the row gap.
  const d = Math.min(1, p.elapsed / 120000);
  const gapPx =
    LAYOUT.carHeight * (CONFIG.gapCarsEasy - (CONFIG.gapCarsEasy - CONFIG.gapCarsHard) * d);

  // Only spawn once the previous (top-most) row has descended a full gap.
  let topY = Infinity;
  const keys = Object.keys(entities);
  for (let i = 0; i < keys.length; i++) {
    const e = entities[keys[i]];
    if (e && e.kind === 'traffic' && e.y < topY) topY = e.y;
  }
  if (topY !== Infinity && topY < gapPx - LAYOUT.carHeight) return entities;

  // Shift the guaranteed corridor by at most one lane so it stays reachable.
  const corridor = clamp(p.corridor + (Math.floor(Math.random() * 3) - 1), 0, LANES - 1);
  p.corridor = corridor;

  // How many of the remaining lanes to block (never the corridor).
  let blocked;
  if (p.elapsed < CONFIG.warmupMs) blocked = 1;
  else if (d > 0.6) blocked = LANES - 1; // only the corridor is open late game
  else blocked = 2;

  // Shuffle the non-corridor lanes and block the first `blocked` of them.
  const candidates = [];
  for (let lane = 0; lane < LANES; lane++) if (lane !== corridor) candidates.push(lane);
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  const y = -LAYOUT.carHeight;
  for (let k = 0; k < blocked && k < candidates.length; k++) {
    const car = makeTrafficCar(candidates[k], y);
    entities[car.id] = car;
  }
  return entities;
};

// 4) MOVE TRAFFIC — scroll cars (and lane stripes) downward relative to the
// player, recycle off-screen cars. All traffic shares one descent speed, so
// rows can never catch up to or overlap one another.
const MoveTraffic = (entities, { time }) => {
  const p = entities.physics;
  if (p.dead) return entities;
  const dt = Math.min(time.delta || 16, 50);

  p.stripeOffset += p.speed * dt;
  if (entities.road) entities.road.offset = p.stripeOffset;

  const down = p.speed * CONFIG.trafficRelSpeed * dt;
  const keys = Object.keys(entities);
  for (let i = 0; i < keys.length; i++) {
    const e = entities[keys[i]];
    if (!e || e.kind !== 'traffic') continue;
    e.y += down;
    if (e.y > LAYOUT.height + e.height) delete entities[keys[i]];
  }
  return entities;
};

// 5) COLLISION — AABB overlap player vs traffic (with a forgiving hitbox).
const Collision = (entities, { dispatch }) => {
  const p = entities.physics;
  const player = entities.player;
  if (p.dead || !player) return entities;

  const pad = 0.16;
  const px = player.x + player.width * pad;
  const pw = player.width * (1 - 2 * pad);
  const py = player.y + player.height * pad;
  const ph = player.height * (1 - 2 * pad);

  const keys = Object.keys(entities);
  for (let i = 0; i < keys.length; i++) {
    const e = entities[keys[i]];
    if (!e || e.kind !== 'traffic') continue;
    const cx = e.x + e.width * pad;
    const cw = e.width * (1 - 2 * pad);
    const cy = e.y + e.height * pad;
    const ch = e.height * (1 - 2 * pad);
    if (px < cx + cw && px + pw > cx && py < cy + ch && py + ph > cy) {
      p.dead = true;
      dispatch({ type: 'game-over', score: p.score });
      break;
    }
  }
  return entities;
};

export default [Steering, Physics, Spawner, MoveTraffic, Collision];
