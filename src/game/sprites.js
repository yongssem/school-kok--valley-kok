import { STAGE, NET } from './constants.js';

/* ── Color Palettes ── */
const SKIN = '#fdd';
const SKIN_SHADOW = '#ecb';
const HAIR_BOY = '#432';
const HAIR_GIRL = '#654';
const BLUE_SHIRT = '#4a90d9';
const BLUE_DARK = '#3570b0';
const RED_SHIRT = '#d94a4a';
const RED_DARK = '#b03535';
const SHORTS = '#345';
const SHOES = '#222';
const BALL_COLOR = '#fff';
const BALL_STRIPE = '#d33';

function shirtColor(charType) {
  if (charType.includes('blue')) return { main: BLUE_SHIRT, dark: BLUE_DARK };
  return { main: RED_SHIRT, dark: RED_DARK };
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
  const moving = Math.abs(player.targetX - player.x) > 2;
  return moving ? 'run' : 'idle';
}

/* ── Head ── */
function drawHead(ctx, x, y, charType, facing) {
  // Face
  px(ctx, x - 5, y - 10, 10, 10, SKIN);
  // Eyes
  const eyeOff = facing > 0 ? 2 : -4;
  px(ctx, x + eyeOff, y - 7, 2, 2, '#222');
  // Mouth
  px(ctx, x + eyeOff - 1, y - 4, 3, 1, '#a66');

  if (isGirl(charType)) {
    // Long hair
    px(ctx, x - 7, y - 14, 14, 6, HAIR_GIRL);
    // Side hair
    const sideX = facing > 0 ? x - 7 : x + 5;
    px(ctx, sideX, y - 8, 3, 14, HAIR_GIRL);
  } else {
    // Short hair
    px(ctx, x - 6, y - 13, 12, 5, HAIR_BOY);
  }
}

/* ── Body (torso) ── */
function drawBody(ctx, x, y, charType) {
  const { main, dark } = shirtColor(charType);
  px(ctx, x - 5, y, 10, 10, main);
  // Collar shadow
  px(ctx, x - 4, y, 8, 2, dark);
}

/* ── Arms ── */
function drawArms(ctx, x, y, pose, facing) {
  switch (pose) {
    case 'spike': {
      // Both arms up
      px(ctx, x - 7, y - 6, 3, 8, SKIN);
      px(ctx, x + 4, y - 6, 3, 8, SKIN);
      // Fists
      px(ctx, x - 7, y - 8, 3, 3, SKIN_SHADOW);
      px(ctx, x + 4, y - 8, 3, 3, SKIN_SHADOW);
      break;
    }
    case 'dive': {
      // Arms stretched forward
      const dx = facing * 8;
      px(ctx, x + dx - 1, y + 2, 6, 3, SKIN);
      break;
    }
    case 'jump': {
      // Arms slightly raised
      px(ctx, x - 8, y - 2, 3, 6, SKIN);
      px(ctx, x + 5, y - 2, 3, 6, SKIN);
      break;
    }
    default: {
      // Idle / run — arms at sides
      px(ctx, x - 8, y + 1, 3, 7, SKIN);
      px(ctx, x + 5, y + 1, 3, 7, SKIN);
    }
  }
}

/* ── Legs ── */
function drawLegs(ctx, x, y, pose, frame) {
  const legY = y + 10;
  switch (pose) {
    case 'jump':
    case 'spike': {
      // Legs tucked
      px(ctx, x - 4, legY, 3, 6, SHORTS);
      px(ctx, x + 1, legY, 3, 6, SHORTS);
      px(ctx, x - 4, legY + 6, 3, 3, SHOES);
      px(ctx, x + 1, legY + 6, 3, 3, SHOES);
      break;
    }
    case 'dive': {
      // Legs behind, stretched
      px(ctx, x - 3, legY, 6, 3, SHORTS);
      px(ctx, x - 3, legY + 3, 6, 2, SHOES);
      break;
    }
    case 'run': {
      // Alternating step
      const step = Math.floor(frame / 6) % 2;
      px(ctx, x - 4, legY, 3, 7 + step * 2, SHORTS);
      px(ctx, x + 1, legY, 3, 7 + (1 - step) * 2, SHORTS);
      px(ctx, x - 4, legY + 7 + step * 2, 3, 3, SHOES);
      px(ctx, x + 1, legY + 7 + (1 - step) * 2, 3, 3, SHOES);
      break;
    }
    default: {
      // Idle
      px(ctx, x - 4, legY, 3, 8, SHORTS);
      px(ctx, x + 1, legY, 3, 8, SHORTS);
      px(ctx, x - 4, legY + 8, 3, 3, SHOES);
      px(ctx, x + 1, legY + 8, 3, 3, SHOES);
    }
  }
}

/* ── Composite player draw ── */
let _frame = 0;
export function tickFrame() { _frame++; }

export function drawPlayer(ctx, player, charType) {
  const pose = getPose(player);
  const facing = player.isLeft ? 1 : -1;
  const headY = player.y - player.h;

  drawHead(ctx, player.x, headY, charType, facing);
  drawBody(ctx, player.x, headY + 10, charType);
  drawArms(ctx, player.x, headY + 10, pose, facing);
  drawLegs(ctx, player.x, headY + 10, pose, _frame);
}

/* ── Ball ── */
export function drawBall(ctx, ball) {
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.rot);

  // Ball body
  const r = ball.r;
  ctx.fillStyle = BALL_COLOR;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Stripe
  ctx.fillStyle = BALL_STRIPE;
  ctx.fillRect(-r, -2, r * 2, 4);

  // Second stripe (cross)
  ctx.fillRect(-2, -r, 4, r * 2);

  ctx.restore();
}

/* ── Background ── */
export function drawBackground(ctx) {
  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, STAGE.GROUND_Y);
  grad.addColorStop(0, '#87ceeb');
  grad.addColorStop(1, '#b0e0f0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE.W, STAGE.GROUND_Y);

  // Pixel clouds
  drawCloud(ctx, 80, 40);
  drawCloud(ctx, 320, 60);
  drawCloud(ctx, 520, 30);

  // Sand / ground
  ctx.fillStyle = '#f0d8a0';
  ctx.fillRect(0, STAGE.GROUND_Y, STAGE.W, STAGE.H - STAGE.GROUND_Y);

  // Ground line
  ctx.fillStyle = '#d4b878';
  ctx.fillRect(0, STAGE.GROUND_Y, STAGE.W, 2);

  // Net
  drawNet(ctx);
}

function drawCloud(ctx, cx, cy) {
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  px(ctx, cx, cy, 20, 6, 'rgba(255,255,255,0.8)');
  px(ctx, cx + 4, cy - 4, 12, 4, 'rgba(255,255,255,0.8)');
  px(ctx, cx + 8, cy - 6, 6, 2, 'rgba(255,255,255,0.7)');
}

function drawNet(ctx) {
  const netLeft = NET.X - NET.W / 2;
  // Pole
  ctx.fillStyle = '#888';
  ctx.fillRect(netLeft, NET.TOP_Y, NET.W, STAGE.GROUND_Y - NET.TOP_Y);
  // Net lines
  ctx.fillStyle = '#fff';
  for (let y = NET.TOP_Y; y < STAGE.GROUND_Y; y += 8) {
    ctx.fillRect(netLeft - 1, y, NET.W + 2, 1);
  }
  // Top bar
  ctx.fillStyle = '#fff';
  ctx.fillRect(netLeft - 2, NET.TOP_Y - 2, NET.W + 4, 3);
}
