// The world: three stages (farmyard, barn, kitchen), obstacle and pickup
// spawning, scrolling, and collision. Pure simulation; render.js draws it.
import { FIELD, PLAYER, PX_PER_METRE, SPEED, STAGES, ESCAPE_DISTANCE } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const OBSTACLE_DEFS = {
  fence: { w: 46, h: 74, jump: true },
  haybale: { w: 96, h: 62, jump: true },
  pumpkin: { w: 56, h: 44, jump: true },
  mud: { w: 130, h: 18, jump: false, slow: true },
  crate: { w: 78, h: 78, jump: true },
  barrel: { w: 64, h: 64, jump: true, rolls: true },
  swingknife: { w: 30, h: 120, jump: false, swing: true },
  oven: { w: 150, h: 112, jump: true },
  fallknife: { w: 26, h: 90, jump: true, falls: true },
  pot: { w: 62, h: 52, jump: true },
  haystack: { w: 140, h: 104, jump: false, hide: true },
};

const STAGE_OBSTACLES = [
  ['fence', 'haybale', 'pumpkin', 'mud', 'haystack'],
  ['crate', 'barrel', 'swingknife', 'haybale', 'haystack', 'fence'],
  ['oven', 'fallknife', 'swingknife', 'pot', 'crate', 'haystack'],
];

function stageIndexFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset(seed);
  }

  reset(seed = this.seed) {
    this.random = mulberry32(seed);
    this.scrollPx = 0;
    this.distance = 0;
    this.speed = SPEED.base;
    this.stageIndex = 0;
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.spawnIn = 420;
    this.mudTimer = 0;
    this.chiliTimer = 0;
    this.time = 0;
    this.finished = false;
    this.escaped = false;
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  speedNow() {
    let s = SPEED.base + SPEED.perStage * this.stageIndex;
    if (this.chiliTimer > 0) s *= 1.35;
    if (this.mudTimer > 0) s *= 0.62;
    return Math.min(s, SPEED.max * 1.35);
  }

  pickObstacle() {
    const table = STAGE_OBSTACLES[this.stageIndex];
    return table[Math.floor(this.random() * table.length)];
  }

  spawnPattern() {
    const kind = this.pickObstacle();
    const def = OBSTACLE_DEFS[kind];
    const x = FIELD.width + 120;
    const base = { kind, x, y: FIELD.groundY - def.h, w: def.w, h: def.h, passed: false, angle: 0, vy: 0, stuck: false, warn: 0 };
    if (kind === 'swingknife') {
      base.pivotX = x + 15;
      base.pivotY = 120;
      base.angle = -0.7 + this.random() * 0.4;
      base.swingSpeed = 1.6 + this.random() * 0.7 + this.stageIndex * 0.35;
    }
    if (kind === 'fallknife') {
      base.y = -140;
      base.vy = 0;
      base.warn = 0.55;
      base.targetX = x;
    }
    if (kind === 'barrel') base.vx = 120 + this.stageIndex * 40;
    this.obstacles.push(base);

    // Sometimes a second obstacle right behind the first, or a corn arc.
    const roll = this.random();
    if (roll < 0.3) {
      const kind2 = this.pickObstacle();
      const def2 = OBSTACLE_DEFS[kind2];
      if (!def2.swing && !def2.falls && !def2.hide) {
        this.obstacles.push({ kind: kind2, x: x + def.w + 170, y: FIELD.groundY - def2.h, w: def2.w, h: def2.h, passed: false, angle: 0, vy: 0, stuck: false, warn: 0 });
      }
    } else if (roll < 0.72) {
      const n = 3 + Math.floor(this.random() * 3);
      for (let i = 0; i < n; i += 1) {
        this.pickups.push({ kind: 'corn', x: x + 60 + i * 44, y: FIELD.groundY - 150 - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 70, taken: false });
      }
    }
    if (this.random() < 0.1) {
      this.pickups.push({ kind: 'feather', x: x + 260, y: FIELD.groundY - 210, taken: false });
    }
    if (this.random() < 0.09) {
      this.pickups.push({ kind: 'chili', x: x + 320, y: FIELD.groundY - 120, taken: false });
    }
  }

  /** Advance the world one fixed step. Returns event names for the game. */
  step(dt, turkey) {
    const events = [];
    this.time += dt;
    if (this.mudTimer > 0) this.mudTimer -= dt;
    if (this.chiliTimer > 0) this.chiliTimer -= dt;
    const speed = this.speedNow();
    this.speed = speed;
    const dx = speed * dt;
    this.scrollPx += dx;
    this.distance = this.scrollPx / PX_PER_METRE;
    const nextStage = stageIndexFor(this.distance);
    if (nextStage !== this.stageIndex) {
      this.stageIndex = nextStage;
      events.push('stage');
    }
    if (this.distance >= ESCAPE_DISTANCE) {
      this.finished = true;
      this.escaped = true;
      return events;
    }

    // Spawn ahead so the turkey always sees what is coming.
    this.spawnIn -= dx;
    if (this.spawnIn <= 0) {
      this.spawnPattern();
      this.spawnIn = 430 + this.random() * 320 - this.stageIndex * 40;
    }

    // Move obstacles, animate swings and falling knives.
    for (const ob of this.obstacles) {
      ob.x -= dx;
      if (ob.kind === 'barrel') ob.x -= (ob.vx || 0) * dt;
      if (ob.kind === 'swingknife') {
        ob.angle = Math.sin(this.time * ob.swingSpeed) * 0.85;
      }
      if (ob.kind === 'fallknife' && !ob.stuck) {
        if (ob.warn > 0) {
          ob.warn -= dt;
        } else {
          ob.vy += 2600 * dt;
          ob.y += ob.vy * dt;
          if (ob.y + ob.h >= FIELD.groundY - 6) {
            ob.y = FIELD.groundY - ob.h - 6;
            ob.stuck = true;
          }
        }
      }
    }
    this.obstacles = this.obstacles.filter((ob) => ob.x + ob.w > -80);
    for (const p of this.pickups) p.x -= dx;
    this.pickups = this.pickups.filter((p) => p.x > -40 && !p.taken);

    // Particles (flames, feathers, dust) drift and fade.
    for (const pt of this.particles) {
      pt.x -= dx * 0.4;
      pt.y += pt.vy * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);

    // Oven flames spit embers while the kitchen scrolls past.
    if (this.stageIndex === 2 && this.random() < dt * 6) {
      const oven = this.obstacles.find((o) => o.kind === 'oven' && o.x > 0 && o.x < FIELD.width);
      if (oven) {
        this.particles.push({ x: oven.x + 20 + this.random() * 110, y: oven.y - 6, vy: -60 - this.random() * 60, life: 0.5, kind: 'ember' });
      }
    }

    // Collisions with the turkey (never while hidden in a haystack).
    const tBox = { x: turkey.x + 8, y: turkey.y + (turkey.state === 'slide' ? PLAYER.height - PLAYER.slideHeight : 0), w: turkey.width - 16, h: turkey.solidHeight };
    for (const ob of this.obstacles) {
      const box = turkey.hidden ? null : this.obstacleBox(ob);
      if (!box) continue;
      if (tBox.x < box.x + box.w && tBox.x + tBox.w > box.x && tBox.y < box.y + box.h && tBox.y + tBox.h > box.y) {
        if (ob.kind === 'mud') {
          if (this.mudTimer <= 0) {
            this.mudTimer = 0.6;
            events.push('mud');
          }
        } else if (ob.kind === 'haystack') {
          // Haystacks are shelter, never a hit.
        } else if (!ob.hit) {
          ob.hit = true;
          events.push('hit');
          events.push(`hit:${ob.kind}`);
        }
      }
      if (!ob.passed && ob.x + ob.w < turkey.x) {
        ob.passed = true;
        events.push('dodge');
      }
    }

    // Pickups.
    for (const p of this.pickups) {
      if (p.taken) continue;
      const px = p.x - 14;
      const py = p.y - 14;
      if (tBox.x < px + 28 && tBox.x + tBox.w > px && tBox.y < py + 28 && tBox.y + tBox.h > py) {
        p.taken = true;
        events.push(p.kind);
      }
    }
    return events;
  }

  obstacleBox(ob) {
    if (ob.kind === 'swingknife') {
      // Blade hangs from a pivot and sweeps; its box follows the angle.
      const len = 150;
      const tipX = ob.pivotX + Math.sin(ob.angle) * len;
      const tipY = ob.pivotY + Math.cos(ob.angle) * len;
      const topX = Math.min(ob.pivotX, tipX) - 14;
      const topY = Math.min(ob.pivotY, tipY);
      return { x: topX, y: topY, w: Math.abs(tipX - ob.pivotX) + 28, h: Math.abs(tipY - ob.pivotY) + 30 };
    }
    if (ob.kind === 'fallknife' && !ob.stuck && ob.warn > 0) return null;
    if (ob.kind === 'mud') return { x: ob.x, y: FIELD.groundY - 10, w: ob.w, h: 10 };
    if (ob.kind === 'haystack') return null;
    return { x: ob.x + 4, y: ob.y + 4, w: ob.w - 8, h: ob.h - 4 };
  }

  /** The haystack the turkey currently overlaps, if any. */
  haystackUnder(turkey) {
    for (const ob of this.obstacles) {
      if (ob.kind !== 'haystack') continue;
      if (turkey.x + turkey.width > ob.x + 10 && turkey.x < ob.x + ob.w - 10) return ob;
    }
    return null;
  }

  burst(x, y, kind, n = 10) {
    for (let i = 0; i < n; i += 1) {
      this.particles.push({ x, y, vy: -40 - Math.random() * 80, life: 0.4 + Math.random() * 0.4, kind });
    }
  }
}
