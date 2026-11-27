// Gobble Dash — rendering: the farmyard, barn and kitchen backdrops, the ground,
// the entities and the particles. One job: paint one frame of the world.
import { CANVAS, GROUND_Y, PALETTE, stageFor } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawHazard } from './hazards.js';

export function drawWorld(ctx, world) {
  const stage = stageFor(world.distanceM);
  drawSky(ctx, stage, world);
  drawBackdrop(ctx, world.stageIndex, world);
  drawGround(ctx, stage, world);
  for (const h of world.hazards) {
    if (h.active) drawHazard(ctx, h);
  }
  drawFarmer(ctx, world.farmer);
  if (world.graceTimer > 0 && Math.floor(world.time * 12) % 2 === 0) {
    // Hit flash: the turkey blinks during the grace period.
    ctx.save();
    ctx.globalAlpha = 0.35;
    drawTurkey(ctx, world.turkey);
    ctx.restore();
  } else {
    drawTurkey(ctx, world.turkey);
  }
  drawParticles(ctx, world);
  drawLeaves(ctx, world);
  if (world.stageFlashTimer > 0) drawStageFlash(ctx, world);
}

function drawSky(ctx, stage, world) {
  // The kitchen is indoors: a dark warm ceiling band instead of open sky.
  if (world.stageIndex === 2) {
    const grad = ctx.createLinearGradient(0, 0, 0, 300);
    grad.addColorStop(0, '#4a2c12');
    grad.addColorStop(1, '#6b4423');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS.width, 300);
    ctx.fillStyle = 'rgba(255,179,71,0.5)';
    for (let i = 0; i < 3; i += 1) {
      const lx = 300 + i * 340;
      ctx.beginPath();
      ctx.arc(lx, 120, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(0.55, stage.sky[1]);
  grad.addColorStop(1, stage.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS.width, GROUND_Y);
  // Low autumn sun.
  ctx.fillStyle = 'rgba(255,236,180,0.9)';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,236,180,0.35)';
  ctx.beginPath();
  ctx.arc(1080, 110, 78, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 + 180 - world.time * 12) % (CANVAS.width + 260) + CANVAS.width + 260) % (CANVAS.width + 260) - 130;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 8, 50, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBackdrop(ctx, stageIndex, world) {
  // Scrolling silhouettes: fences and trees on the farm, beams in the barn,
  // a kitchen window and shelves at the end.
  const scroll = world.distanceM * 40;
  ctx.save();
  if (stageIndex === 0) {
    // Farmhouse + fence line.
    drawFarmhouse(ctx, 1150 - (scroll * 0.3 % 1600), 470);
    drawFarmhouse(ctx, 1150 - ((scroll * 0.3 + 900) % 1600), 470);
    ctx.fillStyle = '#8b5a2b';
    for (let x = -((scroll * 0.6) % 90); x < CANVAS.width; x += 90) {
      ctx.fillRect(x, 540, 8, 60);
      ctx.fillRect(x + 40, 540, 8, 60);
    }
    ctx.fillStyle = '#a9713a';
    ctx.fillRect(0, 552, CANVAS.width, 8);
    ctx.fillRect(0, 574, CANVAS.width, 8);
    // Pumpkin patch.
    for (let i = 0; i < 6; i += 1) {
      const px = ((i * 260 + 120 - scroll * 0.6) % (CANVAS.width + 200) + CANVAS.width + 200) % (CANVAS.width + 200) - 100;
      ctx.fillStyle = PALETTE.orange;
      ctx.beginPath();
      ctx.ellipse(px, 588, 20, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5b3a1e';
      ctx.fillRect(px - 2, 570, 4, 8);
    }
  } else if (stageIndex === 1) {
    // Barn: big red walls, beams, hanging lanterns.
    ctx.fillStyle = '#8f2f23';
    ctx.fillRect(0, 380, CANVAS.width, 220);
    ctx.fillStyle = '#7a2718';
    for (let x = -((scroll * 0.4) % 140); x < CANVAS.width; x += 140) {
      ctx.fillRect(x, 380, 10, 220);
    }
    ctx.fillStyle = '#5e1d12';
    ctx.fillRect(0, 380, CANVAS.width, 14);
    ctx.fillStyle = '#ffb347';
    for (let i = 0; i < 4; i += 1) {
      const lx = ((i * 340 + 160 - scroll * 0.4) % (CANVAS.width + 120) + CANVAS.width + 120) % (CANVAS.width + 120) - 60;
      ctx.beginPath();
      ctx.arc(lx, 430, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,179,71,0.25)';
      ctx.beginPath();
      ctx.arc(lx, 430, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffb347';
    }
  } else {
    // Kitchen: tiled wall, window, hanging pans.
    ctx.fillStyle = '#e8d9b8';
    ctx.fillRect(0, 300, CANVAS.width, 300);
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 2;
    for (let y = 300; y < 600; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS.width, y);
      ctx.stroke();
    }
    for (let x = 0; x < CANVAS.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 300);
      ctx.lineTo(x, 600);
      ctx.stroke();
    }
    // Window with the farm outside.
    ctx.fillStyle = '#7fb3d5';
    ctx.fillRect(180, 330, 220, 150);
    ctx.fillStyle = '#f7c873';
    ctx.beginPath();
    ctx.arc(330, 380, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7d8c3f';
    ctx.fillRect(180, 440, 220, 40);
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 6;
    ctx.strokeRect(180, 330, 220, 150);
    ctx.beginPath();
    ctx.moveTo(290, 330);
    ctx.lineTo(290, 480);
    ctx.moveTo(180, 405);
    ctx.lineTo(400, 405);
    ctx.stroke();
    // Hanging pans.
    ctx.strokeStyle = '#3d2712';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      const px = 760 + i * 120;
      ctx.beginPath();
      ctx.arc(px, 380, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, 354);
      ctx.lineTo(px, 330);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFarmhouse(ctx, x, y) {
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(x, y, 170, 110);
  ctx.fillStyle = PALETTE.brick;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x + 85, y - 56);
  ctx.lineTo(x + 184, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(x + 70, y + 58, 30, 52);
  ctx.fillStyle = '#7fb3d5';
  ctx.fillRect(x + 22, y + 24, 30, 30);
  ctx.fillRect(x + 118, y + 24, 30, 30);
}

function drawGround(ctx, stage, world) {
  const grad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS.height);
  grad.addColorStop(0, stage.ground);
  grad.addColorStop(1, '#4a2c12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, GROUND_Y, CANVAS.width, CANVAS.height - GROUND_Y);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, CANVAS.width, 10);
  // Scrolling dirt dashes.
  const scroll = world.distanceM * 40;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = -((scroll) % 130); x < CANVAS.width; x += 130) {
    ctx.fillRect(x, 640, 46, 5);
    ctx.fillRect(x + 60, 678, 30, 4);
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = p.kind === 'smoke' ? alpha * 0.5 : alpha;
    ctx.fillStyle = p.color;
    if (p.kind === 'smoke') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1.6 - alpha * 0.6), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 4);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
    }
    ctx.restore();
  }
}

function drawLeaves(ctx, world) {
  for (const leaf of world.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(Math.sin(leaf.sway + world.time * 2) * 0.8);
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawStageFlash(ctx, world) {
  const alpha = Math.min(1, world.stageFlashTimer);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(61,39,18,0.55)';
  ctx.fillRect(0, 250, CANVAS.width, 90);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(world.stageFlash, CANVAS.width / 2, 295);
  ctx.restore();
}
