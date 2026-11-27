// Gobble Dash — Gobbles the turkey: run, jump and hide state plus his drawing.
// One job: everything about the player bird (physics, panic, art).
import { GROUND_Y, PALETTE } from './config.js';

export const TURKEY = { width: 58, height: 66, jumpVelocity: -1050, gravity: 1800 };

export function createTurkey() {
  return {
    x: 280,
    y: GROUND_Y, // feet position
    vy: 0,
    jumping: false,
    hiding: false,
    hidden: false, // fully tucked behind a haystack
    panic: 0, // 0..1, eyes bulge when Farmer Gus is close
    runCycle: 0,
    squash: 0,
  };
}

export function turkeyHitbox(t) {
  // Forgiving hitbox: smaller than the drawn bird, so near misses feel fair.
  const w = TURKEY.width * 0.78;
  const h = t.hiding ? TURKEY.height * 0.42 : TURKEY.height * 0.8;
  return { x: t.x - w / 2, y: t.y - h, width: w, height: h };
}

export function turkeyJump(t, playSound) {
  if (t.jumping || t.hiding) return false;
  t.vy = TURKEY.jumpVelocity;
  t.jumping = true;
  if (playSound) playSound('jump');
  return true;
}

export function turkeyHide(t, nearHaystack, playSound) {
  if (t.jumping) return false;
  if (nearHaystack && !t.hiding) {
    t.hiding = true;
    t.hidden = true;
    if (playSound) playSound('hide');
    return true;
  }
  if (!nearHaystack) t.hiding = false;
  return false;
}

export function turkeyUnhide(t) {
  t.hiding = false;
  t.hidden = false;
}

export function updateTurkey(t, dt, running) {
  if (t.jumping) {
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.jumping = false;
      t.squash = 0.12;
    }
  }
  if (running && !t.hiding) t.runCycle += dt * 14;
  if (t.squash > 0) t.squash = Math.max(0, t.squash - dt);
  if (t.panic > 0) t.panic = Math.max(0, t.panic - dt * 0.5);
}

// Draw Gobbles facing right: brown body, fanned tail, red wattle, panicked eye.
export function drawTurkey(ctx, t) {
  const cx = t.x;
  const feet = t.y;
  const bodyY = feet - 34;
  const squashY = 1 + t.squash;
  ctx.save();
  ctx.translate(cx, bodyY);
  ctx.scale(1, squashY);
  if (t.hiding) {
    // Crouched low, only head and tail feathers peeking over the hay.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(0, 6, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(-24, -2, 9, 0, Math.PI * 2);
    ctx.arc(-14, -8, 9, 0, Math.PI * 2);
    ctx.arc(-4, -10, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.red;
    ctx.beginPath();
    ctx.arc(16, -6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(18, -9, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(19, -9, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  // Tail fan.
  const legSwing = t.jumping ? 0 : Math.sin(t.runCycle) * 8;
  ctx.fillStyle = '#8b5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-26, -6, 8, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a9713a';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-24, -4, 4.5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, 26);
  ctx.lineTo(-6 + legSwing, 34);
  ctx.moveTo(6, 26);
  ctx.lineTo(6 - legSwing, 34);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(4, 4, 18, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#5b3a1e';
  ctx.beginPath();
  ctx.ellipse(-2, 2, 14, 18, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Neck + head.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(18, -30, 9, 18, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(24, -44, 11, 0, Math.PI * 2);
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.ellipse(30, -36, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(32, -46);
  ctx.lineTo(44, -42);
  ctx.lineTo(32, -38);
  ctx.closePath();
  ctx.fill();
  // Eye: bulges wide when Gus is close (comic panic).
  const eyeR = 3.2 + t.panic * 3.2;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(26, -48, eyeR + 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(27, -48, eyeR * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
