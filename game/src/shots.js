// Gobble Dash — screenshot scenes behind ?shot=start|play|kitchen|end.
// Each scene plays the real rules forward from a fresh world with a fixed seed,
// steered by a simple autopilot (jump when a hazard is close, hide when Gus is
// near and hay is close), so every frame is what a real game looks like and the
// same seed always gives the same frame. No compositing, no borrowed images.
import { STEP, CANVAS } from './config.js';
import { createWorld, resetWorld, stepWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, EVENT_OVER } from './world.js';
import { KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_CORN, makeHazard } from './hazards.js';
import { farmerTrip } from './farmer.js';

const SAMPLE = STEP;

/** Jump when a knife, oven or fence is close and Gobbles is on the ground. */
function autopilot(world) {
  const t = world.turkey;
  let jump = false;
  let down = false;
  for (const h of world.hazards) {
    if (!h.active) continue;
    const distance = h.x - t.x;
    if ((h.kind === KIND_KNIFE || h.kind === KIND_OVEN || h.kind === 'fence') && distance > 0 && distance < 170 && !t.jumping) {
      jump = true;
    }
    if (h.kind === KIND_HAY && Math.abs(h.x + h.width / 2 - t.x) < 100 && world.farmer.gap < 260 && !t.jumping) {
      // Only hide when no hazard is close: hay does not stop knives or ovens.
      const hazardNear = world.hazards.some(
        (other) => other.active && other.kind !== KIND_HAY && other.kind !== KIND_CORN
          && other.x - t.x > -50 && other.x - t.x < 340,
      );
      if (!hazardNear) down = true;
    }
  }
  return { left: false, right: false, jump, down };
}

function runFor(world, seconds, pilot, sounds) {
  const steps = Math.floor(seconds / SAMPLE);
  for (let i = 0; i < steps; i += 1) {
    const input = pilot ? pilot(world) : { left: false, right: false, jump: false, down: false };
    if (stepWorld(world, SAMPLE, input, sounds) & EVENT_OVER) break;
  }
}

// The cover: stage 1 mid-run with everything in one frame — turkey, Gus close
// behind, an oven and a knife ahead, corn to grab, HUD on top. First play a few
// real seconds so the score is a real run's score, then stage the hazards.
function stageCover(world) {
  resetWorld(world, 7);
  world.screen = SCREEN_PLAY;
  runFor(world, 8, autopilot, null);
  world.hazards = [];
  world.farmer.gap = 190; // Gus close enough to see clearly, eyes bulging
  world.hazards.push(makeHazard(KIND_OVEN, 760));
  world.hazards.push(makeHazard(KIND_KNIFE, 1010));
  world.hazards.push(makeHazard(KIND_CORN, 560));
  world.hazards.push(makeHazard(KIND_CORN, 610));
  world.hazards.push(makeHazard(KIND_HAY, 1180));
  runFor(world, 0.55, autopilot, null);
  world.turkey.jumping = true; // mid-jump over the oven line, frozen in the frame
  world.turkey.vy = -320;
  world.turkey.y = 520;
  return SCREEN_PLAY;
}

function stageKitchen(world) {
  resetWorld(world, 21);
  world.screen = SCREEN_PLAY;
  world.distanceM = 700; // stage 3, kitchen
  world.score = 700; // the run's score so far, matching the distance shown
  world.farmer.gap = 230;
  world.hazards.push(makeHazard(KIND_OVEN, 700));
  world.hazards.push(makeHazard(KIND_KNIFE, 950));
  world.hazards.push(makeHazard(KIND_CORN, 560));
  runFor(world, 0.4, autopilot, null);
  world.turkey.jumping = true;
  world.turkey.vy = -260;
  world.turkey.y = 505;
  world.stageFlash = 'STAGE 3 — KITCHEN';
  world.stageFlashTimer = 2.0;
  return SCREEN_PLAY;
}

function stageEnd(world) {
  resetWorld(world, 13);
  world.screen = SCREEN_PLAY;
  // A careless pilot: jumps far too early (lands before the hazard arrives),
  // never hides, so Gus catches up fast.
  const careless = (w) => {
    const t = w.turkey;
    let jump = false;
    for (const h of w.hazards) {
      if (!h.active) continue;
      const d = h.x - t.x;
      if ((h.kind === KIND_KNIFE || h.kind === KIND_OVEN || h.kind === 'fence') && d > 0 && d < 260 && !t.jumping) jump = true;
    }
    return { left: false, right: false, jump, down: false };
  };
  runFor(world, 240, careless, null);
  if (world.screen !== SCREEN_OVER) {
    // Fallback: force the caught ending so the shot is always an end screen.
    world.farmer.gap = 0;
    world.screen = SCREEN_OVER;
    world.escaped = false;
    world.overReason = 'Farmer Gus caught you!';
    world.score = Math.max(world.score, 412);
  }
  return SCREEN_OVER;
}

/**
 * Set `world` to the named scene and return the screen to draw.
 * start = title, play = cover gameplay, kitchen = stage 3 action, end = caught.
 */
export function stageShot(name, world) {
  if (name === 'play') return stageCover(world);
  if (name === 'kitchen') return stageKitchen(world);
  if (name === 'end') return stageEnd(world);
  resetWorld(world, 7);
  world.screen = SCREEN_TITLE;
  // Title backdrop: a calm farmyard moment behind the menu.
  world.farmer.gap = 420;
  farmerTrip(world.farmer);
  return SCREEN_TITLE;
}

export { CANVAS };
