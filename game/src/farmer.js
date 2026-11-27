// Gobble Dash — Farmer Gus: the named rival who chases, searches and corners.
// One job: the farmer AI (chase / search / corner) plus his drawing.
import { GROUND_Y, PALETTE, PLAYER_X } from './config.js';

export const FARMER = { width: 62, height: 96 };

export function createFarmer() {
  return {
    gap: 340, // pixels behind the turkey; 0 means caught
    searching: false,
    searchTimer: 0,
    tripped: 0,
    runCycle: 0,
    shout: '',
    shoutTimer: 0,
  };
}

export function farmerX(f) {
  return PLAYER_X - f.gap;
}

// Gus gains ground when Gobbles stumbles or dawdles, loses it when Gobbles runs
// clean; while Gobbles hides behind hay Gus stops, scratches his head ("?") and
// looks around, then loses the trail for a while.
export function updateFarmer(f, dt, world) {
  const speed = world.speed;
  if (f.tripped > 0) {
    f.tripped = Math.max(0, f.tripped - dt);
    f.gap += 26 * dt;
    return;
  }
  if (f.searching) {
    f.searchTimer -= dt;
    if (f.searchTimer <= 0) {
      f.searching = false;
      f.gap += 90; // lost the trail: Gobbles slips further ahead
      f.shout = 'Where\'d that bird go?!';
      f.shoutTimer = 1.6;
    }
    return;
  }
  // Chase: Gus runs a touch slower than the scroll, so clean running pulls away
  // from him; every stumble lets him close in.
  f.gap += speed * 0.08 * dt;
  if (world.turkey.hidden) {
    f.searching = true;
    f.searchTimer = 2.0;
    f.shout = '?';
    f.shoutTimer = 2.0;
  }
  if (f.gap < 150) {
    f.shout = 'Come back here, dinner!';
    f.shoutTimer = Math.max(f.shoutTimer, 0.4);
  }
  if (f.shoutTimer > 0) f.shoutTimer -= dt;
  f.runCycle += dt * 12;
  if (f.gap > 560) f.gap = 560; // never falls off the screen entirely
}

export function farmerCaught(f) {
  return f.gap <= 0;
}

// Gus trips over a hay bale now and then: comic timing, and a breather for the player.
export function farmerTrip(f) {
  if (f.tripped <= 0 && !f.searching) {
    f.tripped = 0.9;
    f.shout = 'Oof! My hay!';
    f.shoutTimer = 1.2;
  }
}

export function drawFarmer(ctx, f) {
  const x = farmerX(f);
  if (x < -90) return; // off the left edge: only his shout / arrow is shown by the HUD
  const feet = GROUND_Y;
  const legSwing = f.tripped > 0 ? 0 : Math.sin(f.runCycle) * 10;
  const lean = f.tripped > 0 ? 0.5 : 0.16;
  ctx.save();
  ctx.translate(x, feet - 48);
  ctx.rotate(lean);
  // Legs (blue overalls).
  ctx.strokeStyle = '#2e5a88';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-8, 30);
  ctx.lineTo(-8 + legSwing, 48);
  ctx.moveTo(8, 30);
  ctx.lineTo(8 - legSwing, 48);
  ctx.stroke();
  // Overalls body.
  ctx.fillStyle = '#2e5a88';
  ctx.fillRect(-18, -6, 36, 40);
  // Shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-18, -6, 36, 16);
  // Straps.
  ctx.fillStyle = '#24486e';
  ctx.fillRect(-14, -22, 6, 18);
  ctx.fillRect(8, -22, 6, 18);
  // Arms reaching forward.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(14 + Math.sin(f.runCycle) * 6, 4);
  ctx.moveTo(14, -14);
  ctx.lineTo(30, 2);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(0, -34, 14, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath();
  ctx.ellipse(0, -44, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -46, 12, Math.PI, 0);
  ctx.fill();
  // Moustache + angry eyes.
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-9, -30, 18, 4);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-9, -38, 5, 3);
  ctx.fillRect(4, -38, 5, 3);
  ctx.restore();
  // Shout / search bubble.
  if (f.shout && f.shoutTimer > 0) {
    ctx.save();
    ctx.font = 'bold 20px system-ui, sans-serif';
    const w = ctx.measureText(f.shout).width + 18;
    const bx = Math.min(Math.max(x - w / 2, 8), 1280 - w - 8);
    const by = feet - 150;
    ctx.fillStyle = 'rgba(255,243,214,0.95)';
    ctx.strokeStyle = PALETTE.brown;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, 32, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.brown;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.shout, bx + w / 2, by + 17);
    ctx.restore();
  }
}
