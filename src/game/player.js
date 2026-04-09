import {
  STAGE, NET, GRAVITY_PLAYER, JUMP_VY, MOVE_LERP, PLAYER_W, PLAYER_H, DIVE_VX
} from './constants.js';

export class Player {
  constructor(isLeft) {
    this.isLeft = isLeft;
    this.w = PLAYER_W;
    this.h = PLAYER_H;
    this.x = isLeft ? STAGE.W * 0.25 : STAGE.W * 0.75;
    this.y = STAGE.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.targetX = this.x;
    this.jumping = false;
    this.diving = false;
    this.spike = false;
    this.fist = false;
    this.charType = isLeft ? 'boy_blue' : 'boy_red';
  }

  update() {
    // Lerp horizontal movement toward target
    this.x += (this.targetX - this.x) * MOVE_LERP;

    // Gravity
    if (this.jumping) {
      this.vy += GRAVITY_PLAYER;
      this.y += this.vy;

      if (this.y >= STAGE.GROUND_Y) {
        this.y = STAGE.GROUND_Y;
        this.vy = 0;
        this.jumping = false;
        this.spike = false;
        this.diving = false;
      }
    }

    // Clamp to own side
    const halfW = this.w / 2;
    if (this.isLeft) {
      this.x = Math.max(halfW, Math.min(NET.X - NET.W / 2 - halfW, this.x));
    } else {
      this.x = Math.max(NET.X + NET.W / 2 + halfW, Math.min(STAGE.W - halfW, this.x));
    }
  }

  jump() {
    if (!this.jumping) {
      this.jumping = true;
      this.vy = JUMP_VY;
    }
  }

  dive() {
    if (!this.diving && !this.jumping) {
      this.diving = true;
      this.jumping = true;
      this.vy = JUMP_VY * 0.5;
      this.vx = this.isLeft ? DIVE_VX : -DIVE_VX;
    }
  }

  get onGround() {
    return this.y >= STAGE.GROUND_Y;
  }

  reset() {
    this.x = this.isLeft ? STAGE.W * 0.25 : STAGE.W * 0.75;
    this.y = STAGE.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.jumping = false;
    this.diving = false;
    this.spike = false;
  }
}
