// Game orchestration: states, the fixed-step loop, scoring, the farmer
// chase, mouse buttons, and the ?shot= staging hook for screenshots.
import { FIELD, STEP, ESCAPE_DISTANCE, LIVES, FARMER, PLAYER, STAGES } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import {
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED,
  drawBackground, drawTurkey, drawFarmer, drawHUD, drawTitle, drawEnd, drawPause,
  drawObstacle, drawPickup, drawParticles,
  titleButtons, endButtons, topButtons,
} from './render.js';
import { stageShot } from './shots.js';

const STAGE_SUBTITLES = [
  'Fences, hay and one very angry farmer',
  'Barrels roll, knives swing, the farmer hunts',
  'The oven is hot and the carving knives are out',
];

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new SoundBank();
    this.input.onFirstGesture = () => {
      this.sound.unlock();
      if (this.screen === SCREEN_PLAY) this.sound.startMusic();
    };
    this.world = new World(1);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.screen = SCREEN_TITLE;
    this.paused = false;
    this.muted = false;
    this.score = 0;
    this.best = 0;
    this.lives = LIVES;
    this.corn = 0;
    this.timeSeconds = 0;
    this.time = 0;
    this.titleScroll = 0;
    this.showHowto = false;
    this.toast = '';
    this.toastTimer = 0;
    this.stageFlash = 0;
    this.stageSubtitle = STAGE_SUBTITLES[0];
    this.returning = false;
    this.accumulator = 0;
    this.lastTimestamp = 0;
    this.frozen = false;
    window.__game = this;
  }

  get distance() {
    return this.world.distance;
  }

  get stageName() {
    return STAGES[this.world.stageIndex].name;
  }

  get farmerGap() {
    return this.farmer.gap;
  }

  get dashCooldown() {
    return Math.max(0, this.turkey.dashCooldown);
  }

  reset(seed = 1) {
    this.world.reset(seed);
    this.turkey.reset();
    this.farmer.reset();
    this.score = 0;
    this.lives = LIVES;
    this.corn = 0;
    this.timeSeconds = 0;
    this.toast = '';
    this.toastTimer = 0;
    this.stageFlash = 0;
    this.returning = false;
    this.paused = false;
  }

  startRun() {
    this.reset(1 + Math.floor(Math.random() * 100000));
    this.screen = SCREEN_PLAY;
    this.stageFlash = 2.2;
    this.stageSubtitle = STAGE_SUBTITLES[0];
    this.sound.unlock();
    this.sound.startMusic();
    this.sound.gobble();
  }

  endRun(escaped) {
    this.screen = escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT;
    this.toastTimer = 0;
    if (escaped) {
      this.score += 500 + this.lives * 200;
      this.sound.escaped();
    } else {
      this.sound.caught();
    }
    this.sound.stopMusic();
    this.best = Math.max(this.best, this.score);
  }

  setToast(msg, seconds = 1.6) {
    this.toast = msg;
    this.toastTimer = seconds;
  }

  /** One fixed simulation step with an explicit input object. */
  simulate(dt, want) {
    this.time += dt;
    this.timeSeconds += dt;
    if (this.toastTimer > 0) this.toastTimer -= dt;
    if (this.stageFlash > 0) this.stageFlash -= dt;

    // Hiding: the turkey rides the haystack it is inside.
    const haystack = this.world.haystackUnder(this.turkey);
    const input = { ...want, inHaystack: haystack !== null };
    const turkeyEvents = this.turkey.step(input, this.world.speedNow());
    for (const ev of turkeyEvents) {
      if (ev === 'jump') this.sound.jump();
      if (ev === 'dash') {
        this.sound.dash();
        this.farmer.pushBack(FARMER.lossOnDash);
      }
      if (ev === 'hide') {
        this.sound.gobble();
        this.farmer.pushBack(FARMER.lossOnHide);
        this.setToast('HIDDEN! The farmer lost your trail...');
      }
    }
    if (this.turkey.hidden && haystack) {
      this.turkey.x = haystack.x + 28;
    } else if (!this.turkey.hidden && this.turkey.x < PLAYER.x) {
      this.returning = true;
      this.turkey.x = Math.min(PLAYER.x, this.turkey.x + 620 * dt);
      if (this.turkey.invulnerableTimer <= 0) this.turkey.invulnerableTimer = 0.2;
      if (this.turkey.x >= PLAYER.x) this.returning = false;
    }

    const worldEvents = this.world.step(dt, this.turkey);
    for (const ev of worldEvents) {
      if (ev === 'hit' || ev.startsWith('hit:')) {
        if (ev === 'hit') {
          if (this.turkey.stumble()) {
            this.lives -= 1;
            this.farmer.closeIn(FARMER.gainOnStumble);
            this.sound.thud();
            this.setToast(this.lives > 0 ? 'OUCH! The farmer gains on you!' : 'Last feather... RUN!');
            if (this.lives <= 0) {
              this.endRun(false);
              return;
            }
          }
        }
      } else if (ev === 'corn') {
        this.corn += 1;
        this.score += 10;
        this.farmer.pushBack(FARMER.lossOnCorn);
        this.sound.corn();
      } else if (ev === 'feather') {
        this.lives = Math.min(LIVES, this.lives + 1);
        this.score += 50;
        this.sound.feather();
        this.setToast('GOLDEN FEATHER! +1 life');
      } else if (ev === 'chili') {
        this.world.chiliTimer = 3;
        this.score += 15;
        this.sound.dash();
        this.setToast('CHILI POWER! Extra speed!');
      } else if (ev === 'mud') {
        this.farmer.closeIn(30);
        this.setToast('MUD! You are slowing down...');
      } else if (ev === 'dodge') {
        this.score += 2;
        this.farmer.pushBack(6);
      } else if (ev === 'stage') {
        this.score += 100;
        this.stageFlash = 2.4;
        this.stageSubtitle = STAGE_SUBTITLES[this.world.stageIndex];
        this.sound.gobble();
        this.setToast(`${this.stageName}  +100`, 2);
      }
    }

    // Distance itself scores.
    this.score = Math.max(this.score, Math.floor(this.distance) + this.corn * 10 + this.world.stageIndex * 100);

    this.farmer.step(dt, this.turkey.hidden, this.turkey.state === 'dash');
    if (this.farmer.close && this.farmer.spottedTimer > 0.4 && !this._alarmPlayed) {
      this.sound.alarm();
      this._alarmPlayed = true;
    }
    if (!this.farmer.close) this._alarmPlayed = false;
    if (this.farmer.caughtTurkey) {
      this.endRun(false);
      return;
    }
    if (this.world.escaped) {
      this.endRun(true);
    }
  }

  handleClick() {
    const { clickX: x, clickY: y } = this.input;
    const top = topButtons();
    if (this.screen === SCREEN_TITLE) {
      const btns = titleButtons();
      if (inRect(x, y, btns.start)) {
        this.sound.click();
        this.startRun();
        return true;
      }
      if (inRect(x, y, btns.howto)) {
        this.sound.click();
        this.showHowto = !this.showHowto;
        return true;
      }
      return false;
    }
    if (this.screen === SCREEN_CAUGHT || this.screen === SCREEN_ESCAPED) {
      const btns = endButtons();
      if (inRect(x, y, btns.restart)) {
        this.sound.click();
        this.startRun();
        return true;
      }
      return false;
    }
    if (inRect(x, y, top.pause)) {
      this.paused = !this.paused;
      this.sound.click();
      return true;
    }
    if (inRect(x, y, top.mute)) {
      this.muted = this.sound.toggleMute();
      this.sound.click();
      return true;
    }
    return false;
  }

  frame(timestamp) {
    if (this.frozen) {
      this.render();
      return;
    }
    if (!this.lastTimestamp) this.lastTimestamp = timestamp;
    let dt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    if (dt > 0.25) dt = 0.25;
    this.accumulator += dt;

    if (this.screen === SCREEN_TITLE) {
      this.titleScroll += dt * 40;
      if (this.input.hasClick) this.handleClick();
      if (this.input.confirmPressed) this.startRun();
      this.input.endFrame();
      this.render();
      return;
    }

    if (this.input.hasClick) {
      const consumed = this.handleClick();
      if (consumed) this.input.jumpPressed = false;
    }
    if (this.input.pausePressed) this.paused = !this.paused;
    if (this.input.mutePressed) this.muted = this.sound.toggleMute();

    if (!this.paused && (this.screen === SCREEN_PLAY)) {
      while (this.accumulator >= STEP) {
        this.accumulator -= STEP;
        this.simulate(STEP, {
          jump: this.input.jumpPressed,
          slide: this.input.slideHeld,
          dash: this.input.dashPressed,
          hide: this.input.hidePressed,
        });
        // Edge-triggered inputs fire once per step batch.
        this.input.jumpPressed = false;
        this.input.dashPressed = false;
        this.input.hidePressed = false;
        if (this.screen !== SCREEN_PLAY) break;
      }
    } else {
      this.accumulator = 0;
    }

    if (this.input.confirmPressed && (this.screen === SCREEN_CAUGHT || this.screen === SCREEN_ESCAPED)) {
      this.startRun();
    }
    this.input.endFrame();
    this.render();
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (this.screen === SCREEN_TITLE) {
      drawTitle(ctx, this, this.time);
      return;
    }
    drawBackground(ctx, this.world.stageIndex, this.world.scrollPx);
    for (const ob of this.world.obstacles) drawObstacle(ctx, ob, this.time);
    for (const p of this.world.pickups) drawPickup(ctx, p, this.time);
    drawParticles(ctx, this.world.particles);
    drawFarmer(ctx, this.farmer, this.time);
    drawTurkey(ctx, this.turkey, this.time);
    drawHUD(ctx, this);
    if (this.screen === SCREEN_CAUGHT) drawEnd(ctx, this, false);
    else if (this.screen === SCREEN_ESCAPED) drawEnd(ctx, this, true);
    if (this.paused && this.screen === SCREEN_PLAY) drawPause(ctx);
  }

  run() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      stageShot(this, shot);
      this.frozen = true;
      this.render();
      return;
    }
    const loop = (timestamp) => {
      this.frame(timestamp);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
