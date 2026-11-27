// Gobble Dash — the world: game state, stage progression, spawning, scoring,
// collisions, particles and the step function every frame runs through.
// One job: the rules of the run.
import {
  CANVAS, GROUND_Y, PLAYER_X, PIXELS_PER_METER, ESCAPE_DISTANCE_M, MAX_LIVES,
  GRACE_SECONDS, STAGES, stageFor, stageIndexFor,
} from './config.js';
import { createTurkey, updateTurkey, turkeyHitbox, turkeyJump, turkeyHide, turkeyUnhide } from './turkey.js';
import { createFarmer, updateFarmer, farmerCaught, farmerTrip } from './farmer.js';
import {
  KIND_OVEN, KIND_KNIFE, KIND_FENCE, KIND_CORN, KIND_HAY,
  makeHazard, hazardHitbox, overlaps, updateHazard,
} from './hazards.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

export const EVENT_OVER = 1;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed = 7) {
  const world = {
    seed,
    rng: mulberry32(seed),
    screen: SCREEN_TITLE,
    turkey: createTurkey(),
    farmer: createFarmer(),
    hazards: [],
    particles: [],
    leaves: [],
    distanceM: 0,
    speed: STAGES[0].speed,
    score: 0,
    best: 0,
    lives: MAX_LIVES,
    combo: 0,
    bestCombo: 0,
    cornCollected: 0,
    dodges: 0,
    stageIndex: 0,
    stageFlash: '',
    stageFlashTimer: 0,
    spawnTimer: 1.0,
    graceTimer: 0,
    shake: 0,
    time: 0,
    escaped: false,
    overReason: '',
    message: '',
    messageTimer: 0,
  };
  seedLeaves(world);
  return world;
}

function seedLeaves(world) {
  world.leaves = [];
  for (let i = 0; i < 26; i += 1) {
    world.leaves.push({
      x: world.rng() * CANVAS.width,
      y: world.rng() * CANVAS.height,
      size: 5 + world.rng() * 7,
      speed: 18 + world.rng() * 30,
      sway: world.rng() * Math.PI * 2,
      color: ['#e8b93c', '#c0392b', '#7d8c3f', '#e8722a'][Math.floor(world.rng() * 4)],
    });
  }
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed ?? world.seed);
  fresh.best = world.best;
  Object.keys(fresh).forEach((key) => { world[key] = fresh[key]; });
}

function stageBanner(world, index) {
  world.stageIndex = index;
  world.stageFlash = STAGES[index].label;
  world.stageFlashTimer = 2.4;
  if (index > 0) world.message = index === 1 ? 'Into the barn — ovens ahead!' : 'The kitchen! 350m to freedom!';
  world.messageTimer = 2.4;
}

function spawnPattern(world) {
  const stage = stageFor(world.distanceM);
  const roll = world.rng();
  const x = CANVAS.width + 40;
  if (roll < 0.16) {
    world.hazards.push(makeHazard(KIND_HAY, x));
    return;
  }
  if (roll < 0.34) {
    world.hazards.push(makeHazard(KIND_CORN, x, {}));
    world.hazards.push(makeHazard(KIND_CORN, x + 60, {}));
    world.hazards.push(makeHazard(KIND_CORN, x + 120, {}));
    return;
  }
  if (world.stageIndex === 0) {
    world.hazards.push(makeHazard(roll < 0.62 ? KIND_KNIFE : KIND_FENCE, x));
  } else if (world.stageIndex === 1) {
    const kind = roll < 0.45 ? KIND_OVEN : roll < 0.75 ? KIND_KNIFE : KIND_FENCE;
    world.hazards.push(makeHazard(kind, x));
    if (roll > 0.85) world.hazards.push(makeHazard(KIND_CORN, x + 180, {}));
  } else {
    const kind = roll < 0.4 ? KIND_OVEN : roll < 0.72 ? KIND_KNIFE : KIND_FENCE;
    world.hazards.push(makeHazard(kind, x));
    if (roll < 0.55) world.hazards.push(makeHazard(KIND_KNIFE, x + 170));
    if (roll > 0.8) world.hazards.push(makeHazard(KIND_CORN, x + 260, {}));
  }
  // Gus trips over his own hay now and then.
  if (world.rng() < 0.06) farmerTrip(world.farmer);
}

function addParticles(world, kind, x, y, count) {
  for (let i = 0; i < count; i += 1) {
    world.particles.push({
      kind,
      x: x + (world.rng() - 0.5) * 40,
      y: y + (world.rng() - 0.5) * 20,
      vx: (world.rng() - 0.5) * 160,
      vy: -40 - world.rng() * 140,
      life: 0.7 + world.rng() * 0.6,
      maxLife: 1.3,
      size: 4 + world.rng() * 7,
      color: ['#e8b93c', '#c0392b', '#7d8c3f', '#e8722a'][Math.floor(world.rng() * 4)],
    });
  }
}

function hitTurkey(world, hazard) {
  if (world.graceTimer > 0) return;
  world.lives -= 1;
  world.combo = 0;
  world.graceTimer = GRACE_SECONDS;
  world.shake = 0.35;
  world.farmer.gap = Math.max(0, world.farmer.gap - 150);
  world.turkey.panic = 1;
  addParticles(world, 'hit', world.turkey.x, world.turkey.y - 30, 14);
  if (world.lives <= 0) {
    endRun(world, false, 'Farmer Gus got you!');
  } else {
    world.message = hazard.kind === KIND_OVEN ? 'Ouch! That oven is HOT!' : 'Clink! Watch the knives!';
    world.messageTimer = 1.4;
  }
}

function endRun(world, escaped, reason) {
  world.screen = SCREEN_OVER;
  world.escaped = escaped;
  world.overReason = reason;
  if (escaped) addParticles(world, 'confetti', 640, 200, 90);
  if (world.score > world.best) world.best = world.score;
}

// Step the simulation by dt seconds. `input` is { left, right, jump, down }.
// Returns EVENT_OVER when the run ended this step.
export function stepWorld(world, dt, input, sounds) {
  if (world.screen !== SCREEN_PLAY) return 0;
  world.time += dt;
  const stage = stageFor(world.distanceM);
  const newIndex = stageIndexFor(world.distanceM);
  if (newIndex !== world.stageIndex) stageBanner(world, newIndex);
  world.speed = stage.speed;

  // Speed control: Right runs a little faster (Gus falls behind), Left eases off.
  let speed = world.speed;
  if (input.right) speed *= 1.12;
  if (input.left) speed *= 0.86;

  const playSound = sounds ? (name) => sounds.play(name) : null;
  const turkey = world.turkey;
  if (input.jump) turkeyJump(turkey, playSound);
  const nearHay = world.hazards.some(
    (h) => h.active && h.kind === KIND_HAY && Math.abs(h.x + h.width / 2 - turkey.x) < 110,
  );
  if (input.down) turkeyHide(turkey, nearHay, playSound);
  else turkeyUnhide(turkey);

  const running = !turkey.hidden;
  if (running) {
    world.distanceM += (speed * dt) / PIXELS_PER_METER;
    world.score += (speed * dt) / PIXELS_PER_METER;
  }
  updateTurkey(turkey, dt, running);
  updateFarmer(world.farmer, dt, { ...world, speed });

  // Turkey panic rises as Gus closes in.
  turkey.panic = Math.max(turkey.panic, world.farmer.gap < 180 ? 0.7 : 0);

  // Spawning. Hazards stay at least SPAWN_MIN_GAP apart so a jump over one
  // never lands the turkey on the next: one jump's airtime covers ~470px at
  // top speed, so 560px always leaves room to land and jump again.
  const SPAWN_MIN_GAP = 560;
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    const rightmost = world.hazards.reduce(
      (max, h) => (h.active && h.kind !== KIND_CORN ? Math.max(max, h.x) : max),
      -Infinity,
    );
    if (rightmost <= CANVAS.width + 40 - SPAWN_MIN_GAP) {
      spawnPattern(world);
      const [lo, hi] = stage.spawnGap;
      world.spawnTimer = lo + world.rng() * (hi - lo);
    } else {
      world.spawnTimer = 0.15; // try again shortly
    }
  }

  // Hazards: move, dodge credit, collisions.
  const box = turkeyHitbox(turkey);
  for (const h of world.hazards) {
    if (!h.active) continue;
    updateHazard(h, dt, speed);
    if (h.kind === KIND_CORN) {
      if (overlaps(box, hazardHitbox(h))) {
        h.active = false;
        world.cornCollected += 1;
        world.score += 25;
        if (sounds) sounds.play('corn');
        addParticles(world, 'corn', h.x + 17, h.y + 18, 6);
      }
      continue;
    }
    if (h.kind === KIND_HAY) continue;
    if (!h.passed && h.x + h.width < turkey.x - 30) {
      h.passed = true;
      world.dodges += 1;
      world.combo = Math.min(world.combo + 1, 8);
      world.bestCombo = Math.max(world.bestCombo, world.combo);
      world.score += 10 * world.combo;
      if (sounds) sounds.play('dodge');
    }
    if (overlaps(box, hazardHitbox(h))) hitTurkey(world, h);
  }
  world.hazards = world.hazards.filter((h) => h.active);

  // Oven smoke.
  for (const h of world.hazards) {
    if (h.active && h.kind === KIND_OVEN && world.rng() < dt * 6) {
      world.particles.push({
        kind: 'smoke', x: h.x + h.width / 2, y: h.y - 6,
        vx: -20, vy: -50, life: 0.9, maxLife: 0.9, size: 8, color: '#d8cfc0',
      });
    }
  }

  // Particles + leaves.
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.kind === 'confetti' ? 60 * dt : 0;
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const leaf of world.leaves) {
    leaf.y += leaf.speed * dt;
    leaf.x += Math.sin(leaf.sway + world.time) * 22 * dt - speed * 0.12 * dt;
    if (leaf.y > CANVAS.height + 10) {
      leaf.y = -10;
      leaf.x = world.rng() * CANVAS.width;
    }
    if (leaf.x < -10) leaf.x = CANVAS.width + 10;
  }

  if (world.graceTimer > 0) world.graceTimer -= dt;
  if (world.shake > 0) world.shake -= dt;
  if (world.stageFlashTimer > 0) world.stageFlashTimer -= dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;

  if (farmerCaught(world.farmer) && world.screen === SCREEN_PLAY) {
    endRun(world, false, 'Farmer Gus caught you!');
    return EVENT_OVER;
  }
  if (world.distanceM >= ESCAPE_DISTANCE_M && world.screen === SCREEN_PLAY) {
    endRun(world, true, '1000m — Gobbles is free!');
    return EVENT_OVER;
  }
  if (world.screen === SCREEN_OVER) return EVENT_OVER;
  return 0;
}
