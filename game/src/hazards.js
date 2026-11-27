// Gobble Dash — hazards and pickups: ovens, carving knives, fences, corn, haystacks.
// One job: spawning, movement, collision and drawing of everything Gobbles must
// dodge, jump, hide behind or collect.
import { GROUND_Y, PALETTE } from './config.js';

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_FENCE = 'fence';
export const KIND_CORN = 'corn';
export const KIND_HAY = 'hay';

const SIZES = {
  [KIND_OVEN]: { width: 96, height: 96 },
  [KIND_KNIFE]: { width: 84, height: 30 },
  [KIND_FENCE]: { width: 70, height: 52 },
  [KIND_CORN]: { width: 34, height: 44 },
  [KIND_HAY]: { width: 92, height: 64 },
};

export function makeHazard(kind, x, opts = {}) {
  const size = SIZES[kind];
  return {
    kind,
    x,
    y: GROUND_Y - size.height,
    width: size.width,
    height: size.height,
    active: true,
    passed: false, // counted as a dodge once it slides behind the turkey
    spin: opts.spin ?? 0,
    bob: opts.bob ?? 0,
    phase: Math.random() * Math.PI * 2,
  };
}

export function hazardHitbox(h) {
  // Forgiving hitboxes: knives and ovens bite less than they look.
  const shrinkX = h.kind === KIND_KNIFE ? 0.3 : 0.18;
  const shrinkY = h.kind === KIND_KNIFE ? 0.25 : 0.15;
  return {
    x: h.x + h.width * shrinkX,
    y: h.y + h.height * shrinkY,
    width: h.width * (1 - shrinkX * 2),
    height: h.height * (1 - shrinkY * 2),
  };
}

export function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function updateHazard(h, dt, speed) {
  h.x -= speed * dt;
  if (h.kind === KIND_KNIFE) h.spin += dt * 9;
  if (h.kind === KIND_CORN) h.bob = Math.sin(h.phase + performance.now() / 300) * 4;
  if (h.x + h.width < -40) h.active = false;
}

export function drawHazard(ctx, h) {
  switch (h.kind) {
    case KIND_OVEN: drawOven(ctx, h); break;
    case KIND_KNIFE: drawKnife(ctx, h); break;
    case KIND_FENCE: drawFence(ctx, h); break;
    case KIND_CORN: drawCorn(ctx, h); break;
    case KIND_HAY: drawHay(ctx, h); break;
    default: break;
  }
}

function drawOven(ctx, h) {
  // A hot Thanksgiving oven: brick-red box, glowing door, chimney smoke handled by particles.
  ctx.fillStyle = '#7a2e1d';
  ctx.fillRect(h.x, h.y, h.width, h.height);
  ctx.fillStyle = PALETTE.brick;
  ctx.fillRect(h.x + 4, h.y + 4, h.width - 8, h.height - 8);
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(h.x + 14, h.y + 34, h.width - 28, h.height - 48);
  ctx.strokeStyle = '#3d2712';
  ctx.lineWidth = 3;
  ctx.strokeRect(h.x + 14, h.y + 34, h.width - 28, h.height - 48);
  ctx.strokeStyle = '#3d2712';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(h.x + 14, h.y + 58);
  ctx.lineTo(h.x + h.width - 14, h.y + 58);
  ctx.stroke();
  // Dials.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(h.x + 24, h.y + 18, 5, 0, Math.PI * 2);
  ctx.arc(h.x + 48, h.y + 18, 5, 0, Math.PI * 2);
  ctx.fill();
  // Heat waves.
  ctx.strokeStyle = 'rgba(255,179,71,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(h.x + 20, h.y - 6);
  ctx.quadraticCurveTo(h.x + 26, h.y - 16, h.x + 20, h.y - 24);
  ctx.moveTo(h.x + 48, h.y - 6);
  ctx.quadraticCurveTo(h.x + 54, h.y - 16, h.x + 48, h.y - 24);
  ctx.stroke();
}

function drawKnife(ctx, h) {
  // A spinning carving knife, low to the ground: jump it, don't duck it.
  ctx.save();
  ctx.translate(h.x + h.width / 2, h.y + h.height / 2);
  ctx.rotate(Math.sin(h.spin) * 0.35);
  ctx.fillStyle = PALETTE.metal;
  ctx.beginPath();
  ctx.moveTo(-42, -6);
  ctx.lineTo(18, -10);
  ctx.lineTo(40, 0);
  ctx.lineTo(18, 10);
  ctx.lineTo(-42, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.darkMetal;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-42, -7, 16, 14);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-34, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFence(ctx, h) {
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(h.x + 6, h.y + 8, 8, h.height - 8);
  ctx.fillRect(h.x + h.width - 14, h.y + 8, 8, h.height - 8);
  ctx.fillStyle = '#a9713a';
  ctx.fillRect(h.x, h.y + 6, h.width, 10);
  ctx.fillRect(h.x, h.y + 28, h.width, 10);
}

function drawCorn(ctx, h) {
  const y = h.y + h.bob;
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.ellipse(h.x + 8, y + 10, 7, 16, -0.5, 0, Math.PI * 2);
  ctx.ellipse(h.x + 26, y + 10, 7, 16, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c531';
  ctx.beginPath();
  ctx.ellipse(h.x + 17, y + 18, 11, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a521';
  for (let row = 0; row < 4; row += 1) {
    ctx.fillRect(h.x + 8, y + 4 + row * 9, 18, 2);
  }
}

function drawHay(ctx, h) {
  // A haystack to hide behind: press Down near it and Gus walks right past.
  ctx.fillStyle = '#c89a2e';
  ctx.beginPath();
  ctx.moveTo(h.x, h.y + h.height);
  ctx.quadraticCurveTo(h.x + h.width / 2, h.y - 14, h.x + h.width, h.y + h.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a87c1e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(h.x + 12 + i * 16, h.y + h.height - 6);
    ctx.quadraticCurveTo(h.x + 16 + i * 16, h.y + 26, h.x + 20 + i * 16, h.y + h.height - 6);
    ctx.stroke();
  }
}
