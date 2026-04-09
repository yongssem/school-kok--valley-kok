import { STAGE, NET, BALL_R } from './constants.js';

const FINGER_R = 18;
const AI_SPEED = 3.5; // max pixels per frame the AI finger moves
const AI_REACT_DELAY = 8; // frames of delay before AI reacts

let targetX = STAGE.W * 0.75;
let targetY = STAGE.H * 0.4;
let delayCounter = 0;
let lastBallVx = 0;

/**
 * Simple AI that controls the P2 finger pointer.
 * Returns { x, y } in game coordinates (right side of court).
 */
export function updateAI(ball, currentPos) {
  const rightMin = NET.X + NET.W / 2 + FINGER_R;
  const rightMax = STAGE.W - FINGER_R;

  // Only react when ball is heading toward AI's side or is on AI's side
  const ballComingRight = ball.vx > 0 || ball.x > NET.X;

  if (ballComingRight) {
    delayCounter++;
    if (delayCounter >= AI_REACT_DELAY) {
      // Predict where ball will be
      const predictFrames = 15;
      let px = ball.x + ball.vx * predictFrames;
      let py = ball.y + ball.vy * predictFrames + 0.5 * 0.05 * predictFrames * predictFrames;

      // Clamp prediction to right side
      px = Math.max(rightMin, Math.min(rightMax, px));
      py = Math.max(FINGER_R, Math.min(STAGE.GROUND_Y - FINGER_R, py));

      // Aim slightly below ball to hit it upward
      targetX = px;
      targetY = py + BALL_R * 0.5;
    }
  } else {
    // Ball going away — return to home position
    delayCounter = 0;
    targetX = STAGE.W * 0.75;
    targetY = STAGE.H * 0.5;
  }

  // Move toward target with speed limit
  let dx = targetX - currentPos.x;
  let dy = targetY - currentPos.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist > AI_SPEED) {
    dx = (dx / dist) * AI_SPEED;
    dy = (dy / dist) * AI_SPEED;
  }

  const nx = Math.max(rightMin, Math.min(rightMax, currentPos.x + dx));
  const ny = Math.max(FINGER_R, Math.min(STAGE.GROUND_Y - FINGER_R, currentPos.y + dy));

  lastBallVx = ball.vx;

  return { x: nx, y: ny };
}

export function resetAI() {
  targetX = STAGE.W * 0.75;
  targetY = STAGE.H * 0.4;
  delayCounter = 0;
}
