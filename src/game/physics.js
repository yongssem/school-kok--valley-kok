import { BALL_R } from './constants.js';

const FINGER_R = 18; // finger hitbox radius

/**
 * Collide ball with a finger pointer.
 * finger = { x, y } in game coordinates
 * prevFinger = { x, y } previous frame position (for velocity)
 * Returns new { vx, vy } or null if no collision.
 */
export function collideBallFinger(ball, finger, prevFinger) {
  const dx = ball.x - finger.x;
  const dy = ball.y - finger.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const minDist = BALL_R + FINGER_R;

  if (dist > minDist || dist === 0) return null;

  // Push ball out of finger
  const nx = dx / dist;
  const ny = dy / dist;

  // Finger velocity (how fast the finger moved this frame)
  const fvx = finger.x - prevFinger.x;
  const fvy = finger.y - prevFinger.y;
  const fingerSpeed = Math.sqrt(fvx * fvx + fvy * fvy);

  // Base bounce: reflect along normal + add finger momentum
  const power = Math.max(2, Math.min(fingerSpeed * 0.8, 6));
  return {
    vx: nx * power + fvx * 0.4,
    vy: ny * power + fvy * 0.4,
    // Push ball out of overlap
    px: finger.x + nx * minDist,
    py: finger.y + ny * minDist,
  };
}
