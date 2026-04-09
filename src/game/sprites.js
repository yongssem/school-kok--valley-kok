import { STAGE, NET } from './constants.js';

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

/* ── Scale factor for big characters ── */
const S = 2.5; // base pixel scale

/* ── Head ── */
function drawHead(ctx, cx, topY, charType, facing) {
  const s = S;
  const headW = 22 * s;
  const headH = 20 * s;
  const x = cx - headW / 2;
  const y = topY;

  // Face base
  px(ctx, x + 2*s, y + 4*s, 18*s, 16*s, SKIN);
  // Face highlight
  px(ctx, x + 4*s, y + 5*s, 14*s, 6*s, '#ffe0c8');

  // Eyes
  const eyeX = facing > 0 ? cx + 2*s : cx - 6*s;
  // White
  px(ctx, eyeX, y + 9*s, 4*s, 4*s, '#fff');
  px(ctx, eyeX - 6*s, y + 9*s, 4*s, 4*s, '#fff');
  // Pupils
  px(ctx, eyeX + s, y + 10*s, 2*s, 2*s, '#222');
  px(ctx, eyeX - 5*s, y + 10*s, 2*s, 2*s, '#222');

  // Mouth
  px(ctx, cx - 2*s, y + 15*s, 4*s, s, '#c66');

  // Cheeks (blush)
  px(ctx, x + 3*s, y + 13*s, 3*s, 2*s, '#f9a');
  px(ctx, x + 16*s, y + 13*s, 3*s, 2*s, '#f9a');

  // Hair
  const hairColor = isGirl(charType) ? HAIR_GIRL : HAIR_BOY;
  // Top hair
  px(ctx, x, y, headW, 6*s, hairColor);
  px(ctx, x + s, y - s, (headW - 2*s), 2*s, hairColor);
  // Side hair
  px(ctx, x, y + 4*s, 3*s, 10*s, hairColor);
  px(ctx, x + headW - 3*s, y + 4*s, 3*s, 10*s, hairColor);

  if (isGirl(charType)) {
    // Long side hair flowing down
    const sideX = facing > 0 ? x - 2*s : x + headW - s;
    px(ctx, sideX, y + 6*s, 4*s, 24*s, hairColor);
    // Hair ribbon
    px(ctx, sideX + s, y + 8*s, 2*s, 2*s, charType.includes('blue') ? '#f4a' : '#ff6');
  }

  return y + headH;
}

/* ── Body (torso) ── */
function drawBody(ctx, cx, topY, charType, pose) {
  const s = S;
  const { main, dark, shorts } = shirtColors(charType);
  const bodyW = 18 * s;
  const bodyH = 14 * s;
  const x = cx - bodyW / 2;

  // Shirt
  px(ctx, x, topY, bodyW, bodyH, main);
  // Collar
  px(ctx, cx - 4*s, topY, 8*s, 3*s, dark);
  // Shirt number (center stripe)
  px(ctx, cx - s, topY + 5*s, 2*s, 6*s, dark);

  // Shorts
  const shortsY = topY + bodyH;
  px(ctx, x + s, shortsY, bodyW - 2*s, 8*s, shorts);

  return shortsY + 8*s;
}

/* ── Arms ── */
function drawArms(ctx, cx, shoulderY, pose, facing) {
  const s = S;
  const armW = 5 * s;
  const armH = 14 * s;

  switch (pose) {
    case 'spike': {
      // Both arms raised high
      px(ctx, cx - 14*s, shoulderY - 16*s, armW, 18*s, SKIN);
      px(ctx, cx + 9*s, shoulderY - 16*s, armW, 18*s, SKIN);
      // Fists at top
      px(ctx, cx - 14*s, shoulderY - 18*s, armW + s, 4*s, SKIN_SHADOW);
      px(ctx, cx + 9*s, shoulderY - 18*s, armW + s, 4*s, SKIN_SHADOW);
      break;
    }
    case 'dive': {
      // Arms stretched forward
      const dx = facing * 16 * s;
      px(ctx, cx + dx, shoulderY + 2*s, 12*s, armW, SKIN);
      px(ctx, cx + dx + (facing > 0 ? 10*s : -4*s), shoulderY + 2*s, 4*s, armW, SKIN_SHADOW);
      break;
    }
    case 'jump': {
      // Arms slightly up and out
      px(ctx, cx - 14*s, shoulderY - 4*s, armW, armH, SKIN);
      px(ctx, cx + 9*s, shoulderY - 4*s, armW, armH, SKIN);
      break;
    }
    default: {
      // Idle / run — arms at sides
      px(ctx, cx - 14*s, shoulderY + 2*s, armW, armH, SKIN);
      px(ctx, cx + 9*s, shoulderY + 2*s, armW, armH, SKIN);
      // Hands
      px(ctx, cx - 14*s, shoulderY + 2*s + armH, armW, 3*s, SKIN_SHADOW);
      px(ctx, cx + 9*s, shoulderY + 2*s + armH, armW, 3*s, SKIN_SHADOW);
    }
  }
}

/* ── Legs ── */
function drawLegs(ctx, cx, hipY, pose, frame) {
  const s = S;
  const legW = 6 * s;
  const legH = 16 * s;

  switch (pose) {
    case 'jump':
    case 'spike': {
      // Legs tucked / bent
      px(ctx, cx - 8*s, hipY, legW, 10*s, SKIN);
      px(ctx, cx + 2*s, hipY, legW, 10*s, SKIN);
      // Shoes
      px(ctx, cx - 8*s, hipY + 10*s, legW + s, 4*s, SHOES);
      px(ctx, cx + 2*s, hipY + 10*s, legW + s, 4*s, SHOES);
      break;
    }
    case 'dive': {
      // Legs stretched behind
      px(ctx, cx - 6*s, hipY, 12*s, legW, SKIN);
      px(ctx, cx - 8*s, hipY + s, 4*s, legW - s, SHOES);
      break;
    }
    case 'run': {
      // Alternating legs
      const step = Math.floor(frame / 5) % 2;
      const ext1 = step * 4 * s;
      const ext2 = (1 - step) * 4 * s;
      px(ctx, cx - 8*s, hipY, legW, legH + ext1, SKIN);
      px(ctx, cx + 2*s, hipY, legW, legH + ext2, SKIN);
      px(ctx, cx - 8*s, hipY + legH + ext1, legW + s, 4*s, SHOES);
      px(ctx, cx + 2*s, hipY + legH + ext2, legW + s, 4*s, SHOES);
      break;
    }
    default: {
      // Idle — standing
      px(ctx, cx - 8*s, hipY, legW, legH, SKIN);
      px(ctx, cx + 2*s, hipY, legW, legH, SKIN);
      px(ctx, cx - 8*s, hipY + legH, legW + s, 4*s, SHOES);
      px(ctx, cx + 2*s, hipY + legH, legW + s, 4*s, SHOES);
    }
  }
}

/* ── Composite player draw ── */
let _frame = 0;
export function tickFrame() { _frame++; }

export function drawPlayer(ctx, player, charType) {
  const pose = getPose(player);
  const facing = player.isLeft ? 1 : -1;

  // player.y = feet position (GROUND_Y), draw upward from there
  const feetY = player.y;
  const totalH = player.h;
  const topY = feetY - totalH;

  // Shadow on ground
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(player.x, STAGE.GROUND_Y + 2, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const headBottom = drawHead(ctx, player.x, topY, charType, facing);
  const bodyBottom = drawBody(ctx, player.x, headBottom - 2, charType, pose);
  drawArms(ctx, player.x, headBottom + 2, pose, facing);
  drawLegs(ctx, player.x, bodyBottom, pose, _frame);
}

/* ── Ball — beach volleyball style ── */
export function drawBall(ctx, ball) {
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.rot);

  const r = ball.r;

  // Ball shadow on ground
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.ellipse(4, STAGE.GROUND_Y - ball.y + 2, r * 0.7, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main circle
  ctx.fillStyle = BALL_WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Colored panels (beach volleyball style)
  // Red panel
  ctx.fillStyle = BALL_RED;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, -Math.PI * 0.15, Math.PI * 0.35);
  ctx.closePath();
  ctx.fill();

  // Blue panel
  ctx.fillStyle = BALL_BLUE;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, Math.PI * 0.55, Math.PI * 1.05);
  ctx.closePath();
  ctx.fill();

  // Yellow panel
  ctx.fillStyle = BALL_YELLOW;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, Math.PI * 1.25, Math.PI * 1.75);
  ctx.closePath();
  ctx.fill();

  // Seam lines
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* ── Background — richer like the original ── */
export function drawBackground(ctx) {
  // Sky gradient (deeper blue at top)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, STAGE.GROUND_Y);
  skyGrad.addColorStop(0, '#5588cc');
  skyGrad.addColorStop(0.4, '#77aadd');
  skyGrad.addColorStop(1, '#aaccee');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, STAGE.W, STAGE.GROUND_Y);

  // Distant mountains
  ctx.fillStyle = '#7a9a6a';
  drawMountain(ctx, 100, STAGE.GROUND_Y, 180, 60);
  drawMountain(ctx, 300, STAGE.GROUND_Y, 200, 50);
  drawMountain(ctx, 500, STAGE.GROUND_Y, 160, 55);
  ctx.fillStyle = '#8aaa7a';
  drawMountain(ctx, 50, STAGE.GROUND_Y, 140, 35);
  drawMountain(ctx, 400, STAGE.GROUND_Y, 180, 40);

  // Clouds (bigger, fluffier)
  drawCloud(ctx, 60, 30, 1.5);
  drawCloud(ctx, 200, 55, 1.0);
  drawCloud(ctx, 380, 25, 1.8);
  drawCloud(ctx, 500, 50, 1.2);
  drawCloud(ctx, 560, 70, 0.8);

  // Low horizon clouds
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(0, STAGE.GROUND_Y - 20, STAGE.W, 12);

  // Court / sand
  const sandGrad = ctx.createLinearGradient(0, STAGE.GROUND_Y, 0, STAGE.H);
  sandGrad.addColorStop(0, '#e8c870');
  sandGrad.addColorStop(0.3, '#f0d8a0');
  sandGrad.addColorStop(1, '#e0c080');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, STAGE.GROUND_Y, STAGE.W, STAGE.H - STAGE.GROUND_Y);

  // Court lines
  ctx.fillStyle = '#d4a848';
  ctx.fillRect(0, STAGE.GROUND_Y, STAGE.W, 3);
  ctx.fillStyle = '#c89838';
  ctx.fillRect(0, STAGE.GROUND_Y + 3, STAGE.W, 1);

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

function drawCloud(ctx, cx, cy, scale) {
  const s = scale;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  // Main body
  px(ctx, cx, cy, 30 * s, 10 * s, 'rgba(255,255,255,0.85)');
  px(ctx, cx + 4 * s, cy - 6 * s, 22 * s, 8 * s, 'rgba(255,255,255,0.8)');
  px(ctx, cx + 10 * s, cy - 10 * s, 12 * s, 6 * s, 'rgba(255,255,255,0.7)');
  // Bottom fluff
  px(ctx, cx - 4 * s, cy + 4 * s, 20 * s, 4 * s, 'rgba(255,255,255,0.6)');
}

function drawNet(ctx) {
  const netLeft = NET.X - NET.W / 2;

  // Pole (thick)
  ctx.fillStyle = '#664';
  ctx.fillRect(netLeft - 1, NET.TOP_Y - 4, NET.W + 2, STAGE.GROUND_Y - NET.TOP_Y + 4);

  // Pole cap
  ctx.fillStyle = '#fff';
  ctx.fillRect(netLeft - 3, NET.TOP_Y - 6, NET.W + 6, 4);

  // Net mesh
  for (let y = NET.TOP_Y; y < STAGE.GROUND_Y; y += 6) {
    ctx.fillStyle = y % 12 < 6 ? 'rgba(255,255,255,0.7)' : 'rgba(200,200,200,0.5)';
    ctx.fillRect(netLeft - 2, y, NET.W + 4, 1);
  }

  // Top band (white tape)
  ctx.fillStyle = '#fff';
  ctx.fillRect(netLeft - 4, NET.TOP_Y - 2, NET.W + 8, 5);
}
