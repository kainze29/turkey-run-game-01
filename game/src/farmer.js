// The farmer: he chases, searches and corners. He starts behind the
// turkey and closes in whenever the turkey stumbles; corn, dashes and
// hiding push him back. If the gap closes, the run is over.
import { FARMER, PLAYER } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER.startGap;
    this.x = PLAYER.x - FARMER.startGap;
    this.runCycle = 0;
    this.searching = false;
    this.searchTimer = 0;
    this.spottedTimer = 0;
    this.caught = false;
  }

  /** The farmer's x on screen, from the gap behind the turkey. */
  get screenX() {
    return PLAYER.x - this.gap;
  }

  get close() {
    return this.gap <= FARMER.warnGap;
  }

  get caughtTurkey() {
    return this.gap <= FARMER.catchGap;
  }

  /** One fixed step. `turkeyHidden` makes him stop and search the hay. */
  step(dt, turkeyHidden, turkeyDashing) {
    this.runCycle += dt * 9;
    if (this.searching) {
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) {
        this.searching = false;
        this.gap = Math.min(this.gap + 60, FARMER.maxGap);
      }
      return;
    }
    if (turkeyHidden) {
      this.searching = true;
      this.searchTimer = 1.6;
      this.spottedTimer = 0;
      return;
    }
    // He always gains a little; the turkey must keep earning distance.
    const gain = FARMER.baseApproach * dt * (turkeyDashing ? 0.25 : 1);
    this.gap = Math.max(FARMER.catchGap, this.gap - gain);
    if (this.close) this.spottedTimer += dt;
    else this.spottedTimer = 0;
  }

  pushBack(px) {
    this.gap = Math.min(FARMER.maxGap, this.gap + px);
  }

  closeIn(px) {
    this.gap = Math.max(FARMER.catchGap, this.gap - px);
    if (this.gap <= FARMER.warnGap) this.spottedTimer += 0.4;
  }
}
