// Gobble Dash — entry point: canvas setup, the game loop, screen state machine,
// keyboard/mouse wiring and the ?shot= screenshot scenes.
// One job: glue everything together and run the game.
import { CANVAS, STEP } from './config.js';
import {
  createWorld, resetWorld, stepWorld,
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER, EVENT_OVER,
} from './world.js';
import { drawWorld } from './render.js';
import { drawHUD, drawTitle, drawPause, drawEnd, titleButtonRect, endButtonRect, pointInRect } from './hud.js';
import { createInput, sampleInput, takeClick } from './input.js';
import { createSounds } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS.width, window.innerHeight / CANVAS.height);
  canvas.width = CANVAS.width;
  canvas.height = CANVAS.height;
  canvas.style.width = `${Math.floor(CANVAS.width * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS.height * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));
const world = createWorld(Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 7);
const input = createInput(canvas);
const sounds = createSounds();

let shotScreen = null;
if (shotName) {
  // Screenshot mode: stage a deterministic scene, draw it once, stop.
  shotScreen = stageShot(shotName, world);
  drawFrame(0);
  if (statusEl) statusEl.textContent = `Gobble Dash screenshot: ${shotName}`;
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      tick();
    }
    drawFrame(now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function startRun() {
  resetWorld(world);
  world.screen = SCREEN_PLAY;
  world.stageFlash = 'STAGE 1 — FARMYARD';
  world.stageFlashTimer = 2.4;
  sounds.ensure();
  sounds.play('gobble');
  if (statusEl) statusEl.textContent = 'Gobble Dash: running! Jump the knives, dodge the ovens, hide in the hay.';
}

function tick() {
  const click = takeClick(input);
  if (world.screen === SCREEN_TITLE) {
    if (click && pointInRect(click.x, click.y, titleButtonRect())) {
      sounds.play('click');
      startRun();
    }
    return;
  }
  if (world.screen === SCREEN_OVER) {
    if (click && pointInRect(click.x, click.y, endButtonRect())) {
      sounds.play('click');
      startRun();
    }
    return;
  }
  if (world.screen === SCREEN_PAUSE) {
    if (click) world.screen = SCREEN_PLAY;
    return;
  }
  const sampled = sampleInput(input);
  const event = stepWorld(world, STEP, sampled, sounds);
  if (event & EVENT_OVER) {
    if (world.escaped) sounds.play('escape');
    else sounds.play('caught');
    if (statusEl) {
      statusEl.textContent = world.escaped
        ? `Escaped! Score ${Math.floor(world.score)}.`
        : `Caught! Score ${Math.floor(world.score)}. Press R to run again.`;
    }
  }
}

function drawFrame(timeSeconds) {
  ctx.save();
  // Screen shake on hits.
  if (world.shake > 0) {
    const magnitude = world.shake * 18;
    ctx.translate((Math.random() - 0.5) * magnitude, (Math.random() - 0.5) * magnitude);
  }
  if (world.screen === SCREEN_TITLE) {
    drawWorld(ctx, world);
    drawTitle(ctx, world);
  } else if (world.screen === SCREEN_PLAY) {
    drawWorld(ctx, world);
    drawHUD(ctx, world, sounds.muted);
  } else if (world.screen === SCREEN_PAUSE) {
    drawWorld(ctx, world);
    drawHUD(ctx, world, sounds.muted);
    drawPause(ctx);
  } else if (world.screen === SCREEN_OVER) {
    drawWorld(ctx, world);
    drawEnd(ctx, world);
  }
  ctx.restore();
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (event.code === 'Enter') {
    if (world.screen === SCREEN_TITLE || world.screen === SCREEN_OVER) startRun();
    return;
  }
  if (event.code === 'KeyR') {
    if (world.screen === SCREEN_OVER || world.screen === SCREEN_PLAY || world.screen === SCREEN_PAUSE) startRun();
    return;
  }
  if (event.code === 'KeyP') {
    if (world.screen === SCREEN_PLAY) world.screen = SCREEN_PAUSE;
    else if (world.screen === SCREEN_PAUSE) world.screen = SCREEN_PLAY;
    return;
  }
  if (event.code === 'KeyM') {
    sounds.toggleMute();
  }
});
