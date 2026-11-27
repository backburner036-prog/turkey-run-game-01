// Gobble Dash — HUD, title screen, pause and end screens.
// One job: every pixel of interface the player reads (score, distance, lives,
// Farmer Gus distance, menus, buttons).
import { CANVAS, ESCAPE_DISTANCE_M, MAX_LIVES, PALETTE, stageFor } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER } from './world.js';

const HUD_FONT = 'bold 26px system-ui, sans-serif';
const BIG_FONT = 'bold 34px system-ui, sans-serif';

export function drawHUD(ctx, world, muted) {
  const stage = stageFor(world.distanceM);
  // Top bar.
  ctx.save();
  ctx.fillStyle = 'rgba(61,39,18,0.78)';
  ctx.fillRect(0, 0, CANVAS.width, 64);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = BIG_FONT;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 20, 34);
  ctx.font = HUD_FONT;
  ctx.fillText(`${Math.floor(world.distanceM)}m / ${ESCAPE_DISTANCE_M}m`, 300, 34);
  ctx.fillText(stage.label, 560, 34);
  if (world.combo >= 2) {
    ctx.fillStyle = '#ffb347';
    ctx.fillText(`COMBO x${world.combo}`, 880, 34);
  }
  // Lives as hearts.
  for (let i = 0; i < MAX_LIVES; i += 1) {
    drawHeart(ctx, 1150 + i * 36, 32, i < world.lives);
  }
  if (muted) {
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', 1100, 34);
  }
  ctx.restore();

  // Farmer Gus distance meter (bottom-left): the threat you can see.
  const gapM = Math.max(0, Math.round(world.farmer.gap / 40));
  ctx.save();
  ctx.fillStyle = 'rgba(61,39,18,0.78)';
  ctx.fillRect(16, CANVAS.height - 58, 300, 42);
  ctx.fillStyle = world.farmer.gap < 150 ? '#ff6b5e' : PALETTE.cream;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const label = world.farmer.searching
    ? 'GUS IS SEARCHING… ?'
    : world.farmer.gap >= 560
      ? 'GUS: far behind — keep running!'
      : `GUS: ${gapM}m behind you!`;
  ctx.fillText(label, 28, CANVAS.height - 36);
  ctx.restore();

  // Toast message.
  if (world.messageTimer > 0 && world.message) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.messageTimer);
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.cream;
    ctx.strokeStyle = 'rgba(61,39,18,0.9)';
    ctx.lineWidth = 5;
    ctx.strokeText(world.message, CANVAS.width / 2, 110);
    ctx.fillText(world.message, CANVAS.width / 2, 110);
    ctx.restore();
  }
  // Controls hint, small, bottom-right.
  ctx.save();
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Space jump · ↓ hide in hay · P pause · M mute', CANVAS.width - 16, CANVAS.height - 16);
  ctx.restore();
}

function drawHeart(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? '#e74c3c' : 'rgba(255,243,214,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-14, -2, -8, -14, 0, -6);
  ctx.bezierCurveTo(8, -14, 14, -2, 0, 10);
  ctx.fill();
  ctx.restore();
}

export function drawTitle(ctx, world) {
  ctx.save();
  // Warm panel.
  ctx.fillStyle = 'rgba(61,39,18,0.72)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('GOBBLE DASH', CANVAS.width / 2, 190);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('3 Stages, 1 Farmer, 0 Dinners', CANVAS.width / 2, 248);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('Gobbles the turkey is on the run from Thanksgiving.', CANVAS.width / 2, 300);
  ctx.fillText('Farmer Gus is coming. Dodge the ovens and carving knives,', CANVAS.width / 2, 336);
  ctx.fillText('grab the corn, hide in the hay — and run 1000m to freedom.', CANVAS.width / 2, 372);
  // Controls card.
  ctx.fillStyle = 'rgba(255,243,214,0.12)';
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(CANVAS.width / 2 - 330, 410, 660, 96, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('← → run faster / slower    SPACE jump    ↓ hide in hay', CANVAS.width / 2, 446);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('P pause · M mute · R restart · mouse works on every button', CANVAS.width / 2, 480);
  // Start button.
  drawButton(ctx, CANVAS.width / 2 - 150, 540, 300, 64, '▶  RUN, GOBBLES!');
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to run', CANVAS.width / 2, 636);
  if (world.best > 0) {
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(`Best score this session: ${Math.floor(world.best)}`, CANVAS.width / 2, 672);
  }
  ctx.restore();
}

export function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(61,39,18,0.7)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CANVAS.width / 2, 320);
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('Press P or click to keep running', CANVAS.width / 2, 380);
  ctx.restore();
}

export function drawEnd(ctx, world) {
  ctx.save();
  ctx.fillStyle = world.escaped ? 'rgba(46,125,50,0.78)' : 'rgba(120,20,10,0.78)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillText(world.escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS.width / 2, 200);
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillStyle = '#ffb347';
  ctx.fillText(world.escaped ? 'Not today, Thanksgiving!' : world.overReason, CANVAS.width / 2, 258);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, CANVAS.width / 2, 330);
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText(`Distance ${Math.floor(world.distanceM)}m · Corn ${world.cornCollected} · Dodges ${world.dodges} · Best combo x${world.bestCombo}`, CANVAS.width / 2, 378);
  if (world.score >= world.best && world.score > 0) {
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('★ New best score this session! ★', CANVAS.width / 2, 420);
  }
  drawButton(ctx, CANVAS.width / 2 - 150, 470, 300, 64, '↻  RUN AGAIN (R)');
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Press R or click to run again', CANVAS.width / 2, 580);
  ctx.restore();
}

export function drawButton(ctx, x, y, w, h, label) {
  ctx.save();
  ctx.fillStyle = PALETTE.orange;
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

export function titleButtonRect() {
  return { x: CANVAS.width / 2 - 150, y: 540, width: 300, height: 64 };
}

export function endButtonRect() {
  return { x: CANVAS.width / 2 - 150, y: 470, width: 300, height: 64 };
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.width && py >= rect.y && py <= rect.y + rect.height;
}

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER };
