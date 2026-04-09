import {
  STAGE, NET, GRAVITY_BALL, BALL_BOUNCE_WALL, BALL_BOUNCE_NET, BALL_R
} from './constants.js';

export class Ball {
  constructor() {
    this.r = BALL_R;
    this.x = STAGE.W * 0.25;
    this.y = 100;
    this.vx = 0;
    this.vy = 0;
    this.rot = 0;
  }

  update() {
    this.vy += GRAVITY_BALL;
    this.x += this.vx;
    this.y += this.vy;
    this.rot += this.vx * 0.05;

    // Wall bounce (left/right)
    if (this.x - this.r < 0) {
      this.x = this.r;
      this.vx = Math.abs(this.vx) * BALL_BOUNCE_WALL;
    } else if (this.x + this.r > STAGE.W) {
      this.x = STAGE.W - this.r;
      this.vx = -Math.abs(this.vx) * BALL_BOUNCE_WALL;
    }

    // Ceiling bounce
    if (this.y - this.r < 0) {
      this.y = this.r;
      this.vy = Math.abs(this.vy) * BALL_BOUNCE_WALL;
    }

    // Net collision
    this._collideNet();

    // Ground — returns which side scored
    if (this.y + this.r >= STAGE.GROUND_Y) {
      this.y = STAGE.GROUND_Y - this.r;
      this.vy = 0;
      this.vx = 0;
      // Ball landed on left side → P2 scores, right side → P1 scores
      if (this.x < NET.X) return 'right';
      return 'left';
    }

    return null;
  }

  _collideNet() {
    const netLeft = NET.X - NET.W / 2;
    const netRight = NET.X + NET.W / 2;

    // Only check if ball is near net height
    if (this.y + this.r < NET.TOP_Y) return;

    // Ball hitting net from left
    if (this.x + this.r > netLeft && this.x < NET.X && this.vx > 0) {
      this.x = netLeft - this.r;
      this.vx = -Math.abs(this.vx) * BALL_BOUNCE_NET;
    }
    // Ball hitting net from right
    else if (this.x - this.r < netRight && this.x > NET.X && this.vx < 0) {
      this.x = netRight + this.r;
      this.vx = Math.abs(this.vx) * BALL_BOUNCE_NET;
    }

    // Ball landing on top of net
    if (
      this.x + this.r > netLeft &&
      this.x - this.r < netRight &&
      this.y + this.r > NET.TOP_Y &&
      this.vy > 0
    ) {
      this.y = NET.TOP_Y - this.r;
      this.vy = -Math.abs(this.vy) * BALL_BOUNCE_NET;
    }
  }

  reset(leftServe) {
    this.x = leftServe ? STAGE.W * 0.25 : STAGE.W * 0.75;
    this.y = 100;
    this.vx = 0;
    this.vy = 0;
    this.rot = 0;
  }
}
