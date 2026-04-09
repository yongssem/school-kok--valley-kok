import { STAGE, NET, PLAYER_H } from './constants.js';

/* ── Color Palettes ── */
const SKIN = '#fdd0b0';
const SKIN_SHADOW = '#e0a880';
const HAIR_BOY = '#432';
const HAIR_GIRL = '#654';
const BLUE_SHIRT = '#4a90d9';
const BLUE_DARK = '#3570b0';
const RED_SHIRT = '#d94a4a';
const RED_DARK = '#b03535';
const SHORTS_BLUE = '#2a4a6a';
const SHORTS_RED = '#6a2a2a';
const SHOES = '#333';
const BALL_WHITE = '#f8f8f8';
const BALL_RED = '#d33';
const BALL_BLUE = '#48c';
const BALL_YELLOW = '#fd3';

function shirtColors(charType) {
  if (charType.includes('blue')) return { main: BLUE_SHIRT, dark: BLUE_DARK, shorts: SHORTS_BLUE };
  return { main: RED_SHIRT, dark: RED_DARK, shorts: SHORTS_RED };
}

function isGirl(charType) {
  return charType.includes('girl');
}

/* ── Pixel helper ── */
function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

/* ── Pose detection ── */
function getPose(player) {
  if (player.diving) return 'dive';
  if (player.spike || (player.jumping && player.fist)) return 'spike';
  if (player.jumping) return 'jump';
  const moving = Math.abs(player.targetX - player.x) > 3;
  return moving ? 'run' : 'idle';
}

/*
 * Character layout — fits exactly in PLAYER_H (48px):
 *   Head:   14px  (y+0  ~ y+14)
 *   Body:   12px  (y+14 ~ y+26)
 *   Shorts:  6px  (y+26 ~ y+32)
 *   Legs:   12px  (y+32 ~ y+44)
 *   Shoes:   4px  (y+44 ~ y+48)
 */

/* ── Head (14px tall) ── */
function drawHead(ctx, cx, y, charType, facing) {
  // Face
  px(ctx, cx - 7, y + 3, 14, 11, SKIN);
  px(ctx, cx - 5, y + 4, 10, 4, '#ffe0c8'); // highlight

  // Eyes
  const ex = facing > 0 ? cx + 1 : cx - 5;
  px(ctx, ex, y + 6, 3, 3, '#fff');
  px(ctx, ex - 5, y + 6, 3, 3, '#fff');
  px(ctx, ex + 1, y + 7, 1, 1, '#222');
  px(ctx, ex - 4, y + 7, 1, 1, '#222');

  // Mouth
  px(ctx, cx - 1, y + 11, 3, 1, '#c66');

  // Cheeks
  px(ctx, cx - 6, y + 9, 2, 1, '#f9a');
  px(ctx, cx + 5, y + 9, 2, 1, '#f9a');

  // Hair
  const hc = isGirl(charType) ? HAIR_GIRL : HAIR_BOY;
  px(ctx, cx - 8, y, 16, 4, hc);       // top
  px(ctx, cx - 8, y + 3, 2, 7, hc);    // left side
  px(ctx, cx + 6, y + 3, 2, 7, hc);    // right side

  if (isGirl(charType)) {
    // Long flowing hair
    const sx = facing > 0 ? cx - 9 : cx + 7;
    px(ctx, sx, y + 4, 3, 18, hc);
    // Ribbon
    px(ctx, sx + 1, y + 6, 1, 2, charType.includes('blue') ? '#f4a' : '#ff6');
  }
}

/* ── Body (12px shirt + 6px shorts = 18px) ── */
function drawBody(ctx, cx, y, charType) {
  const { main, dark, shorts } = shirtColors(charType);
  // Shirt
  px(ctx, cx - 8, y, 16, 12, main);
  px(ctx, cx - 6, y, 12, 2, dark);      // collar
  px(ctx, cx - 1, y + 4, 2, 6, dark);   // center stripe

  // Shorts
  px(ctx, cx - 7, y + 12, 14, 6, shorts);
}

/* ── Arms ── */
function drawArms(ctx, cx, shoulderY, pose, facing) {
  switch (pose) {
    case 'spike':
      // Arms up high
      px(ctx, cx - 12, shoulderY - 12, 4, 14, SKIN);
      px(ctx, cx + 8, shoulderY - 12, 4, 14, SKIN);
      px(ctx, cx - 12, shoulderY - 14, 4, 3, SKIN_SHADOW);
      px(ctx, cx + 8, shoulderY - 14, 4, 3, SKIN_SHADOW);
      break;
    case 'dive': {
      const dx = facing * 12;
      px(ctx, cx + dx, shoulderY + 2, 10, 4, SKIN);
      break;
    }
    case 'jump':
      px(ctx, cx - 12, shoulderY - 2, 4, 10, SKIN);
      px(ctx, cx + 8, shoulderY - 2, 4, 10, SKIN);
      break;
    default:
      // Arms at sides
      px(ctx, cx - 12, shoulderY + 1, 4, 12, SKIN);
      px(ctx, cx + 8, shoulderY + 1, 4, 12, SKIN);
      px(ctx, cx - 12, shoulderY + 13, 4, 2, SKIN_SHADOW);
      px(ctx, cx + 8, shoulderY + 13, 4, 2, SKIN_SHADOW);
  }
}

/* ── Legs (12px leg + 4px shoe = 16px) ── */
function drawLegs(ctx, cx, hipY, pose, frame) {
  switch (pose) {
    case 'jump':
    case 'spike':
      // Tucked
      px(ctx, cx - 6, hipY, 5, 8, SKIN);
      px(ctx, cx + 1, hipY, 5, 8, SKIN);
      px(ctx, cx - 6, hipY + 8, 5, 4, SHOES);
      px(ctx, cx + 1, hipY + 8, 5, 4, SHOES);
      break;
    case 'dive':
      px(ctx, cx - 5, hipY, 10, 4, SKIN);
      px(ctx, cx - 6, hipY + 2, 4, 3, SHOES);
      break;
    case 'run': {
      const step = Math.floor(frame / 5) % 2;
      const e1 = step * 3;
      const e2 = (1 - step) * 3;
      px(ctx, cx - 6, hipY, 5, 12 + e1, SKIN);
      px(ctx, cx + 1, hipY, 5, 12 + e2, SKIN);
      px(ctx, cx - 6, hipY + 12 + e1, 5, 4, SHOES);
      px(ctx, cx + 1, hipY + 12 + e2, 5, 4, SHOES);
      break;
    }
    default:
      // Idle
      px(ctx, cx - 6, hipY, 5, 12, SKIN);
      px(ctx, cx + 1, hipY, 5, 12, SKIN);
      px(ctx, cx - 6, hipY + 12, 5, 4, SHOES);
      px(ctx, cx + 1, hipY + 12, 5, 4, SHOES);
  }
}

/* ── Composite player draw ── */
let _frame = 0;
export function tickFrame() { _frame++; }

export function drawPlayer(ctx, player, charType) {
  const pose = getPose(player);
  const facing = player.isLeft ? 1 : -1;

  // player.y = feet position (GROUND_Y), draw upward
  const topY = player.y - PLAYER_H;
  const cx = player.x;

  // Shadow on ground
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(cx, STAGE.GROUND_Y + 2, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  drawHead(ctx, cx, topY, charType, facing);           // y+0..14
  drawBody(ctx, cx, topY + 14, charType);               // y+14..32
  drawArms(ctx, cx, topY + 16, pose, facing);           // from shoulder
  drawLegs(ctx, cx, topY + 32, pose, _frame);           // y+32..48
}

/* ── Ball — beach volleyball style ── */
export function drawBall(ctx, ball) {
  const r = ball.r;

  // Shadow on ground (drawn BEFORE rotate so it stays flat)
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 3, STAGE.GROUND_Y + 2, r * 0.6, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.rot);

  // Main circle
  ctx.fillStyle = BALL_WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Colored panels
  ctx.fillStyle = BALL_RED;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, -Math.PI * 0.15, Math.PI * 0.35);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = BALL_BLUE;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, Math.PI * 0.55, Math.PI * 1.05);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = BALL_YELLOW;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, Math.PI * 1.25, Math.PI * 1.75);
  ctx.closePath();
  ctx.fill();

  // Seams
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* ── Cloud animation state ── */
const clouds = [
  { baseX: 60,  y: 30, s: 1.5, speed: 0.15 },
  { baseX: 200, y: 55, s: 1.0, speed: 0.20 },
  { baseX: 380, y: 25, s: 1.8, speed: 0.10 },
  { baseX: 500, y: 50, s: 1.2, speed: 0.18 },
  { baseX: 560, y: 70, s: 0.8, speed: 0.25 },
];
let cloudOffset = 0;

export function tickClouds() {
  cloudOffset += 1;
}

/* ── Background ── */
export function drawBackground(ctx) {
  // Sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, STAGE.GROUND_Y);
  skyGrad.addColorStop(0, '#5588cc');
  skyGrad.addColorStop(0.4, '#77aadd');
  skyGrad.addColorStop(1, '#aaccee');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, STAGE.W, STAGE.GROUND_Y);

  // Mountains
  ctx.fillStyle = '#7a9a6a';
  drawMountain(ctx, 100, STAGE.GROUND_Y, 180, 60);
  drawMountain(ctx, 300, STAGE.GROUND_Y, 200, 50);
  drawMountain(ctx, 500, STAGE.GROUND_Y, 160, 55);
  ctx.fillStyle = '#8aaa7a';
  drawMountain(ctx, 50, STAGE.GROUND_Y, 140, 35);
  drawMountain(ctx, 400, STAGE.GROUND_Y, 180, 40);

  // Animated clouds
  for (const c of clouds) {
    const cx = (c.baseX + cloudOffset * c.speed) % (STAGE.W + 80) - 40;
    drawCloud(ctx, cx, c.y, c.s);
  }

  // Horizon haze
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(0, STAGE.GROUND_Y - 20, STAGE.W, 12);

  // Sand ground
  const sandGrad = ctx.createLinearGradient(0, STAGE.GROUND_Y, 0, STAGE.H);
  sandGrad.addColorStop(0, '#e8c870');
  sandGrad.addColorStop(0.3, '#f0d8a0');
  sandGrad.addColorStop(1, '#e0c080');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, STAGE.GROUND_Y, STAGE.W, STAGE.H - STAGE.GROUND_Y);

  // Court top line
  ctx.fillStyle = '#d4a848';
  ctx.fillRect(0, STAGE.GROUND_Y, STAGE.W, 3);

  // Net
  drawNet(ctx);
}

function drawMountain(ctx, cx, baseY, w, h) {
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.lineTo(cx, baseY - h);
  ctx.lineTo(cx + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawCloud(ctx, cx, cy, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  px(ctx, cx, cy, 30 * s, 10 * s, 'rgba(255,255,255,0.85)');
  px(ctx, cx + 4 * s, cy - 6 * s, 22 * s, 8 * s, 'rgba(255,255,255,0.8)');
  px(ctx, cx + 10 * s, cy - 10 * s, 12 * s, 6 * s, 'rgba(255,255,255,0.7)');
  px(ctx, cx - 4 * s, cy + 4 * s, 20 * s, 4 * s, 'rgba(255,255,255,0.6)');
}

function drawNet(ctx) {
  const netLeft = NET.X - NET.W / 2;
  ctx.fillStyle = '#664';
  ctx.fillRect(netLeft - 1, NET.TOP_Y - 4, NET.W + 2, STAGE.GROUND_Y - NET.TOP_Y + 4);
  ctx.fillStyle = '#fff';
  ctx.fillRect(netLeft - 3, NET.TOP_Y - 6, NET.W + 6, 4);
  for (let y = NET.TOP_Y; y < STAGE.GROUND_Y; y += 6) {
    ctx.fillStyle = y % 12 < 6 ? 'rgba(255,255,255,0.7)' : 'rgba(200,200,200,0.5)';
    ctx.fillRect(netLeft - 2, y, NET.W + 4, 1);
  }
  ctx.fillStyle = '#fff';
  ctx.fillRect(netLeft - 4, NET.TOP_Y - 2, NET.W + 8, 5);
}
