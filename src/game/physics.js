import { SPIKE_VX, SPIKE_VY, PLAYER_W, PLAYER_H, BALL_R } from './constants.js';

/**
 * Check and resolve collision between ball and player.
 * Returns true if collision occurred.
 * Pure function — caller applies returned velocity changes.
 */
export function collideBallPlayer(ball, player) {
  const dx = ball.x - player.x;
  const dy = ball.y - (player.y - player.h / 2);
  const hitW = PLAYER_W / 2 + BALL_R;
  const hitH = PLAYER_H / 2 + BALL_R;

  if (Math.abs(dx) > hitW || Math.abs(dy) > hitH) return null;

  // Determine hit angle
  const angle = Math.atan2(dy, dx);
  const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
  const baseSpeed = Math.max(speed, 5);

  // Spike: airborne + fist
  if (player.jumping && player.fist) {
    const dir = player.isLeft ? 1 : -1;
    return {
      vx: dir * SPIKE_VX,
      vy: -SPIKE_VY,
    };
  }

  // Normal bounce
  const bounceSpeed = baseSpeed * 0.85;
  return {
    vx: Math.cos(angle) * bounceSpeed,
    vy: Math.min(Math.sin(angle) * bounceSpeed, -3),
  };
}
