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

/* ── Cloud animation ── */
const clouds = [
  { baseX: 40,  y: 25, s: 1.8, speed: 0.12 },
  { baseX: 180, y: 45, s: 1.2, speed: 0.18 },
  { baseX: 350, y: 20, s: 2.0, speed: 0.08 },
  { baseX: 480, y: 40, s: 1.4, speed: 0.15 },
  { baseX: 580, y: 55, s: 1.0, speed: 0.22 },
];
let cloudOffset = 0;

export function tickClouds() {
  cloudOffset += 1;
}

/* ── Background — sunset beach (matching back1.png) ── */
export function drawBackground(ctx) {
  // Sunset sky gradient (purple → pink → orange → yellow)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, STAGE.GROUND_Y);
  skyGrad.addColorStop(0, '#4a2c6a');    // deep purple top
  skyGrad.addColorStop(0.25, '#8b4a8a'); // purple-pink
  skyGrad.addColorStop(0.45, '#d4738a'); // warm pink
  skyGrad.addColorStop(0.65, '#e8a060'); // orange
  skyGrad.addColorStop(0.85, '#f0c848'); // golden
  skyGrad.addColorStop(1, '#f8e880');    // bright yellow horizon
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, STAGE.W, STAGE.GROUND_Y);

  // Sun (large, near horizon)
  const sunY = STAGE.GROUND_Y - 30;
  const sunGrad = ctx.createRadialGradient(STAGE.W / 2, sunY, 0, STAGE.W / 2, sunY, 80);
  sunGrad.addColorStop(0, 'rgba(255,240,200,0.9)');
  sunGrad.addColorStop(0.4, 'rgba(255,200,100,0.5)');
  sunGrad.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(STAGE.W / 2, sunY, 80, 0, Math.PI * 2);
  ctx.fill();

  // Sun core
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath();
  ctx.arc(STAGE.W / 2, sunY, 25, 0, Math.PI * 2);
  ctx.fill();

  // Animated clouds (warm pink/orange tones)
  for (const c of clouds) {
    const cx = (c.baseX + cloudOffset * c.speed) % (STAGE.W + 100) - 50;
    drawCloud(ctx, cx, c.y, c.s);
  }

  // Distant ocean strip
  ctx.fillStyle = '#c07848';
  ctx.fillRect(0, STAGE.GROUND_Y - 12, STAGE.W, 12);
  ctx.fillStyle = '#d88850';
  ctx.fillRect(0, STAGE.GROUND_Y - 6, STAGE.W, 6);

  // Sand / beach court
  const sandGrad = ctx.createLinearGradient(0, STAGE.GROUND_Y, 0, STAGE.H);
  sandGrad.addColorStop(0, '#e8b848');
  sandGrad.addColorStop(0.3, '#f0c860');
  sandGrad.addColorStop(1, '#d8a838');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, STAGE.GROUND_Y, STAGE.W, STAGE.H - STAGE.GROUND_Y);

  // Court lines (white marking)
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(40, STAGE.GROUND_Y + 2, STAGE.W - 80, 2);
  // Side lines
  ctx.fillRect(40, STAGE.GROUND_Y + 2, 2, STAGE.H - STAGE.GROUND_Y - 4);
  ctx.fillRect(STAGE.W - 42, STAGE.GROUND_Y + 2, 2, STAGE.H - STAGE.GROUND_Y - 4);

  // Palm trees
  drawPalmTree(ctx, 18, STAGE.GROUND_Y, 70);
  drawPalmTree(ctx, STAGE.W - 22, STAGE.GROUND_Y, 65);
  drawPalmTree(ctx, 55, STAGE.GROUND_Y, 45);
  drawPalmTree(ctx, STAGE.W - 58, STAGE.GROUND_Y, 50);

  // Net
  drawNet(ctx);
}

function drawCloud(ctx, cx, cy, s) {
  // Warm sunset clouds (pink/orange)
  const colors = [
    'rgba(230,160,140,0.7)',
    'rgba(240,180,150,0.6)',
    'rgba(220,140,130,0.5)',
  ];
  px(ctx, cx, cy, 30 * s, 8 * s, colors[0]);
  px(ctx, cx + 5 * s, cy - 5 * s, 20 * s, 7 * s, colors[1]);
  px(ctx, cx + 10 * s, cy - 8 * s, 10 * s, 5 * s, colors[2]);
  px(ctx, cx - 3 * s, cy + 3 * s, 18 * s, 4 * s, colors[1]);
}

function drawPalmTree(ctx, x, groundY, height) {
  // Trunk (slightly curved)
  ctx.strokeStyle = '#6a4a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + 6, groundY - height * 0.6, x + 3, groundY - height);
  ctx.stroke();

  // Trunk highlight
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 1, groundY);
  ctx.quadraticCurveTo(x + 7, groundY - height * 0.6, x + 4, groundY - height);
  ctx.stroke();

  // Leaves
  const lx = x + 3;
  const ly = groundY - height;
  ctx.fillStyle = '#3a8a3a';
  drawLeaf(ctx, lx, ly, -30, 28);
  drawLeaf(ctx, lx, ly, -60, 24);
  drawLeaf(ctx, lx, ly, 10, 26);
  drawLeaf(ctx, lx, ly, 40, 22);
  drawLeaf(ctx, lx, ly, -10, 30);
  // Darker leaves behind
  ctx.fillStyle = '#2a6a2a';
  drawLeaf(ctx, lx, ly, -80, 20);
  drawLeaf(ctx, lx, ly, 70, 18);
}

function drawLeaf(ctx, x, y, angleDeg, len) {
  const a = angleDeg * Math.PI / 180;
  const ex = x + Math.cos(a) * len;
  const ey = y + Math.sin(a) * len;
  const cx1 = x + Math.cos(a) * len * 0.3 + Math.sin(a) * 6;
  const cy1 = y + Math.sin(a) * len * 0.3 - Math.cos(a) * 6;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(cx1, cy1, ex, ey + 4);
  ctx.quadraticCurveTo(cx1 - Math.sin(a) * 4, cy1 + Math.cos(a) * 4, x, y);
  ctx.fill();
}

function drawNet(ctx) {
  const netLeft = NET.X - NET.W / 2;

  // Pole
  ctx.fillStyle = '#555';
  ctx.fillRect(netLeft - 1, NET.TOP_Y - 6, NET.W + 2, STAGE.GROUND_Y - NET.TOP_Y + 6);

  // Pole cap
  ctx.fillStyle = '#eee';
  ctx.fillRect(netLeft - 3, NET.TOP_Y - 8, NET.W + 6, 4);

  // Net mesh (alternating)
  for (let y = NET.TOP_Y; y < STAGE.GROUND_Y; y += 5) {
    ctx.fillStyle = y % 10 < 5 ? 'rgba(255,255,255,0.6)' : 'rgba(220,220,220,0.4)';
    ctx.fillRect(netLeft - 3, y, NET.W + 6, 1);
  }

  // Top white band
  ctx.fillStyle = '#fff';
  ctx.fillRect(netLeft - 4, NET.TOP_Y - 3, NET.W + 8, 5);
}
