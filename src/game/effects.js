// Particles, trails, screen shake — all in-memory, no external assets

/* ── Particles ── */
const particles = [];

export function spawnParticles(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 1.5 + Math.random() * 2.5;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 20 + Math.random() * 15,
      maxLife: 35,
      r: 2 + Math.random() * 2,
      color,
    });
  }
}

export function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05; // tiny gravity
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function drawParticles(ctx) {
  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ── Ball trail (ring buffer) ── */
const TRAIL_LEN = 5;
const trail = [];

export function pushTrail(x, y) {
  trail.push({ x, y });
  if (trail.length > TRAIL_LEN) trail.shift();
}

export function drawTrail(ctx, r) {
  for (let i = 0; i < trail.length; i++) {
    const t = trail[i];
    const alpha = (i + 1) / (trail.length + 1) * 0.25;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(t.x, t.y, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function clearTrail() {
  trail.length = 0;
}

/* ── Finger pointer trail ── */
const FINGER_TRAIL_LEN = 6;
const fingerTrails = { p1: [], p2: [] };

export function pushFingerTrail(key, x, y) {
  const t = fingerTrails[key];
  t.push({ x, y });
  if (t.length > FINGER_TRAIL_LEN) t.shift();
}

export function drawFingerTrail(ctx, key, color) {
  const t = fingerTrails[key];
  if (t.length < 2) return;
  ctx.lineCap = 'round';
  for (let i = 1; i < t.length; i++) {
    const alpha = i / t.length * 0.5;
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2 + i * 0.5;
    ctx.beginPath();
    ctx.moveTo(t[i - 1].x, t[i - 1].y);
    ctx.lineTo(t[i].x, t[i].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/* ── Screen shake ── */
let shakeFrames = 0;
let shakeIntensity = 0;

export function triggerShake(frames = 6, intensity = 3) {
  shakeFrames = frames;
  shakeIntensity = intensity;
}

export function getShakeOffset() {
  if (shakeFrames <= 0) return { x: 0, y: 0 };
  shakeFrames--;
  const i = shakeIntensity * (shakeFrames / 6);
  return {
    x: (Math.random() - 0.5) * i * 2,
    y: (Math.random() - 0.5) * i * 2,
  };
}

/* ── Rally counter ── */
let rallyCount = 0;
let rallyMessage = null;
let rallyMessageTimer = 0;

export function addRally() {
  rallyCount++;
  if (rallyCount >= 10 && rallyCount % 5 === 0) {
    rallyMessage = rallyCount >= 20 ? 'AMAZING RALLY!' : 'NICE RALLY!';
    rallyMessageTimer = 90;
  }
}

export function resetRally() {
  rallyCount = 0;
}

export function getRallyCount() {
  return rallyCount;
}

export function updateRallyMessage() {
  if (rallyMessageTimer > 0) {
    rallyMessageTimer--;
    if (rallyMessageTimer <= 0) rallyMessage = null;
  }
}

export function getRallyMessage() {
  return rallyMessage;
}
