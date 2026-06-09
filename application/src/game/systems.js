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

// 3) SPAWNER — periodically inject a wave of traffic. Always leaves at least one
// lane open so every wave is passable; difficulty tightens the gap over time.
const Spawner = (entities, { time }) => {
  const p = entities.physics;
  if (p.dead) return entities;

  p.spawnTimer -= time.delta || 16;
  if (p.spawnTimer > 0) return entities;

  const interval = Math.max(
    CONFIG.spawnMin,
    CONFIG.spawnBase - p.elapsed * CONFIG.spawnDecay,
  );
  p.spawnTimer = interval;

  const warming = p.elapsed < CONFIG.warmupMs;
  const y = -LAYOUT.carHeight - Math.random() * 50;

  // How many lanes to leave open this wave (more open lanes = easier).
  const difficulty = Math.min(1, p.elapsed / 120000);
  let openLanes;
  if (warming) openLanes = LANES - 1; // single car during warmup
  else if (Math.random() < 0.45 + difficulty * 0.25) openLanes = difficulty > 0.6 ? 1 : 2;
  else openLanes = LANES - 1;

  // Pick which lanes stay open.
  const lanes = [...Array(LANES).keys()];
  for (let i = lanes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
  }
  const open = new Set(lanes.slice(0, openLanes));

  for (let lane = 0; lane < LANES; lane++) {
    if (open.has(lane)) continue;
    const speedFactor = 0.5 + Math.random() * 0.32; // 0.5..0.82 of world speed
    const car = makeTrafficCar(lane, y, speedFactor);
    entities[car.id] = car;
  }
  return entities;
};

// 4) MOVE TRAFFIC — scroll cars (and lane stripes) downward relative to the
// player, recycle off-screen cars.
const MoveTraffic = (entities, { time }) => {
  const p = entities.physics;
  if (p.dead) return entities;
  const dt = Math.min(time.delta || 16, 50);

  p.stripeOffset += p.speed * dt;
  if (entities.road) entities.road.offset = p.stripeOffset;

  const keys = Object.keys(entities);
  for (let i = 0; i < keys.length; i++) {
    const e = entities[keys[i]];
    if (!e || e.kind !== 'traffic') continue;
    const rel = p.speed * (1 - e.speedFactor); // slower cars fall back faster
    e.y += rel * dt;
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
