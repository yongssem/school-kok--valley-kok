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

/* ── Finger comet tail (sparkle particles that fade behind movement) ── */
const cometParticles = { p1: [], p2: [] };

export function pushFingerTrail(key, x, y) {
  const arr = cometParticles[key];
  // Spawn 1-2 sparkle particles at current position with slight random offset
  const count = 1 + (Math.random() > 0.5 ? 1 : 0);
  for (let i = 0; i < count; i++) {
    arr.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5 + 0.3,
      life: 12 + Math.random() * 10,
      maxLife: 22,
      r: 1.5 + Math.random() * 2,
    });
  }
  // Cap total particles
  if (arr.length > 40) arr.splice(0, arr.length - 40);
}

export function drawFingerTrail(ctx, key, color) {
  const arr = cometParticles[key];
  for (let i = arr.length - 1; i >= 0; i--) {
    const p = arr[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    if (p.life <= 0) { arr.splice(i, 1); continue; }

    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha * 0.7;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
    ctx.fill();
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
