import { SPIKE_VX, SPIKE_VY, PLAYER_W, PLAYER_H, BALL_R } from './constants.js';

/**
 * Check and resolve collision between ball and player.
 * Pure function — caller applies returned velocity changes.
 */
export function collideBallPlayer(ball, player) {
  // Player center is at (player.x, player.y - player.h/2)
  const pcx = player.x;
  const pcy = player.y - player.h / 2;
  const dx = ball.x - pcx;
  const dy = ball.y - pcy;
  const hitW = PLAYER_W / 2 + BALL_R;
  const hitH = PLAYER_H / 2 + BALL_R;

  if (Math.abs(dx) > hitW || Math.abs(dy) > hitH) return null;

  const angle = Math.atan2(dy, dx);
  const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
  const baseSpeed = Math.max(speed, 3);

  // Spike: airborne + fist
  if (player.jumping && player.fist) {
    const dir = player.isLeft ? 1 : -1;
    return {
      vx: dir * SPIKE_VX,
      vy: -SPIKE_VY,
    };
  }

  // Normal bounce — gentler
  const bounceSpeed = baseSpeed * 0.7;
  return {
    vx: Math.cos(angle) * bounceSpeed,
    vy: Math.min(Math.sin(angle) * bounceSpeed, -2),
  };
}
