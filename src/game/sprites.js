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

/* ── Background image ── */
let bgImage = null;
let bgLoaded = false;

const bgImg = new Image();
bgImg.src = '/back2.png';
bgImg.onload = () => { bgImage = bgImg; bgLoaded = true; };

export function tickClouds() {} // kept for API compat

/* ── Background — back1.png + net overlay ── */
export function drawBackground(ctx) {
  if (bgLoaded) {
    ctx.drawImage(bgImage, 0, 0, STAGE.W, STAGE.H);
  } else {
    // Fallback while loading
    ctx.fillStyle = '#4a2c6a';
    ctx.fillRect(0, 0, STAGE.W, STAGE.H);
  }

  // Draw net on top of the image
  drawNet(ctx);
}

function drawNet(ctx) {
  const netLeft = NET.X - NET.W / 2;

  // Pole
  ctx.fillStyle = '#555';
  ctx.fillRect(netLeft - 1, NET.TOP_Y - 6, NET.W + 2, STAGE.GROUND_Y - NET.TOP_Y + 6);

  // Pole cap
  ctx.fillStyle = '#eee';
  ctx.fillRect(netLeft - 3, NET.TOP_Y - 8, NET.W + 6, 4);

  // Net mesh
  for (let y = NET.TOP_Y; y < STAGE.GROUND_Y; y += 5) {
    ctx.fillStyle = y % 10 < 5 ? 'rgba(255,255,255,0.55)' : 'rgba(220,220,220,0.35)';
    ctx.fillRect(netLeft - 3, y, NET.W + 6, 1);
  }

  // Top white band
  ctx.fillStyle = '#fff';
  ctx.fillRect(netLeft - 4, NET.TOP_Y - 3, NET.W + 8, 5);
}
