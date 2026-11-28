// The turkey: physics, animation state and the three moves (jump, slide,
// dash) plus hiding in a haystack. Pure state, no drawing: render.js draws it.
import { FIELD, PLAYER, STEP } from './config.js';

export const TURKEY_STATE = { RUN: 'run', JUMP: 'jump', SLIDE: 'slide', HIDE: 'hide', DASH: 'dash' };

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PLAYER.x;
    this.y = FIELD.groundY - PLAYER.height;
    this.vy = 0;
    this.width = PLAYER.width;
    this.height = PLAYER.height;
    this.onGround = true;
    this.jumpsUsed = 0;
    this.state = TURKEY_STATE.RUN;
    this.slideTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.hideTimer = 0;
    this.hidden = false;
    this.invulnerableTimer = 0;
    this.runCycle = 0;
    this.blinkTimer = 2.5;
    this.flap = 0;
    this.stumbleTimer = 0;
  }

  get bottom() {
    return this.y + this.height;
  }

  get solidHeight() {
    return this.state === TURKEY_STATE.SLIDE ? PLAYER.slideHeight : PLAYER.height;
  }

  /** One fixed step. `want` carries the frame's inputs; returns events. */
  step(want, speed) {
    const events = [];
    this.runCycle += STEP * (speed / 30);
    this.blinkTimer -= STEP;
    if (this.blinkTimer <= -0.12) this.blinkTimer = 2 + Math.random() * 2;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= STEP;
    if (this.stumbleTimer > 0) this.stumbleTimer -= STEP;
    if (this.dashCooldown > 0) this.dashCooldown -= STEP;

    // Dash: a short burst that also clears a stumble.
    if (want.dash && this.dashCooldown <= 0 && this.dashTimer <= 0 && !this.hidden) {
      this.dashTimer = PLAYER.dashSeconds;
      this.dashCooldown = PLAYER.dashCooldown;
      this.state = TURKEY_STATE.DASH;
      this.stumbleTimer = 0;
      events.push('dash');
    }
    if (this.dashTimer > 0) {
      this.dashTimer -= STEP;
      this.flap = 1;
      if (this.dashTimer <= 0 && this.onGround) this.state = TURKEY_STATE.RUN;
    }

    // Hiding only works inside a haystack and on the ground.
    if (want.hide && want.inHaystack && this.onGround && !this.hidden) {
      this.hidden = true;
      this.hideTimer = PLAYER.hideSeconds;
      this.state = TURKEY_STATE.HIDE;
      events.push('hide');
    }
    if (this.hidden) {
      this.hideTimer -= STEP;
      if (this.hideTimer <= 0 || !want.inHaystack) {
        this.hidden = false;
        this.state = TURKEY_STATE.RUN;
      }
      return events;
    }

    // Jump (and a smaller double jump in the air).
    if (want.jump) {
      if (this.onGround) {
        this.vy = PLAYER.jumpVelocity;
        this.onGround = false;
        this.jumpsUsed = 1;
        this.state = TURKEY_STATE.JUMP;
        events.push('jump');
      } else if (this.jumpsUsed === 1) {
        this.vy = PLAYER.doubleJumpVelocity;
        this.jumpsUsed = 2;
        this.flap = 1;
        events.push('jump');
      }
    }

    // Slide: low profile under swinging knives and low branches.
    if (want.slide && this.onGround && this.dashTimer <= 0) {
      this.state = TURKEY_STATE.SLIDE;
      this.slideTimer += STEP;
    } else if (this.state === TURKEY_STATE.SLIDE) {
      this.state = TURKEY_STATE.RUN;
      this.slideTimer = 0;
    }

    // Vertical physics.
    if (!this.onGround) {
      this.vy += PLAYER.gravity * STEP;
      this.y += this.vy * STEP;
      if (this.bottom >= FIELD.groundY) {
        this.y = FIELD.groundY - PLAYER.height;
        this.vy = 0;
        this.onGround = true;
        this.jumpsUsed = 0;
        if (this.state === TURKEY_STATE.JUMP) this.state = TURKEY_STATE.RUN;
      }
    }
    if (this.flap > 0) this.flap -= STEP * 2.2;
    return events;
  }

  /** Called when an obstacle clips the turkey. */
  stumble() {
    if (this.invulnerableTimer > 0) return false;
    this.invulnerableTimer = PLAYER.invulnerable;
    this.stumbleTimer = 0.55;
    return true;
  }

  get visible() {
    // Blink while invulnerable; invisible while hidden in hay.
    if (this.hidden) return false;
    if (this.invulnerableTimer > 0) return Math.floor(this.invulnerableTimer * 12) % 2 === 0;
    return true;
  }
}
