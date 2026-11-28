// Screenshot staging behind ?shot=start|play|kitchen|end. Each scene plays
// the real rules forward from a fresh world, steered by a simple autopilot
// (jump the next fence, slide under a swinging knife, dash when the farmer
// closes in, hide in hay when he is near), so every frame is what a real
// game looks like and the same seed always gives the same frame.
import { FIELD, STEP, ESCAPE_DISTANCE } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';

const SAMPLE = STEP;
const JUMP_AHEAD = 190;
const SLIDE_AHEAD = 210;

/** The nearest obstacle ahead of the turkey, if any. */
function nextObstacle(game) {
  let best = null;
  for (const ob of game.world.obstacles) {
    if (ob.x + ob.w < game.turkey.x) continue;
    if (!best || ob.x < best.x) best = ob;
  }
  return best;
}

/** Decide one frame of input for the turkey from the world in front of it. */
function autopilot(game, careful) {
  const turkey = game.turkey;
  const want = { jump: false, slide: false, dash: false, hide: false };
  const ob = nextObstacle(game);
  if (ob) {
    const gap = ob.x - (turkey.x + turkey.width);
    if (ob.kind === 'swingknife') {
      // Slide under the sweeping blade while it is close.
      if (gap < SLIDE_AHEAD && gap > -40 && turkey.onGround) want.slide = true;
    } else if (ob.kind === 'haystack') {
      // Hide when the farmer is breathing down the turkey's neck.
      if (game.farmer.gap < 170 && gap < 60 && gap > -60) want.hide = true;
      else if (gap < JUMP_AHEAD && gap > 0 && turkey.onGround && careful) want.jump = true;
    } else if (ob.kind === 'mud') {
      if (gap < 120 && gap > 0 && turkey.onGround) want.jump = true;
    } else if (ob.kind === 'fallknife' && !ob.stuck) {
      // Wait it out: do not dash under a falling knife.
      if (gap < 90 && gap > -20) want.slide = true;
    } else if (gap < JUMP_AHEAD && gap > 0 && turkey.onGround) {
      want.jump = true;
    } else if (gap < 60 && gap > 0 && !turkey.onGround && turkey.jumpsUsed === 1) {
      want.jump = true;
    }
  }
  if (game.farmer.gap < 110 && turkey.dashCooldown <= 0) want.dash = true;
  return want;
}

function simulate(game, seconds, careful) {
  const steps = Math.floor(seconds / SAMPLE);
  for (let i = 0; i < steps; i += 1) {
    if (game.screen !== SCREEN_PLAY) break;
    game.simulate(SAMPLE, autopilot(game, careful));
  }
}

/**
 * Set `game` to the named scene and freeze it there for the screenshot.
 * Returns the screen the game should show.
 */
export function stageShot(game, name) {
  game.reset(7);
  game.screen = SCREEN_PLAY;
  game.stageFlash = 0;
  if (name === 'start') {
    game.screen = SCREEN_TITLE;
    game.titleScroll = 260;
    game.time = 4.2;
    game.best = 1240;
    return SCREEN_TITLE;
  }
  if (name === 'play') {
    simulate(game, 15, true);
    game.time = 15;
    return SCREEN_PLAY;
  }
  if (name === 'kitchen') {
    // Run until the kitchen, retrying with new seeds if caught early.
    for (let attempt = 0; attempt < 4; attempt += 1) {
      game.reset(11 + attempt * 5);
      game.screen = SCREEN_PLAY;
      game.stageFlash = 0;
      let guard = 0;
      while (game.screen === SCREEN_PLAY && game.distance < 700 && guard < 60 * 120) {
        game.simulate(SAMPLE, autopilot(game, true));
        guard += 1;
      }
      if (game.screen === SCREEN_PLAY && game.distance >= 680) break;
    }
    simulate(game, 2.5, true);
    game.stageFlash = 0;
    return SCREEN_PLAY;
  }
  // 'end': play well until the turkey escapes, then show the escape screen.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    game.reset(21 + attempt * 7);
    game.screen = SCREEN_PLAY;
    game.stageFlash = 0;
    let guard = 0;
    while (game.screen === SCREEN_PLAY && guard < 60 * 200) {
      game.simulate(SAMPLE, autopilot(game, true));
      guard += 1;
    }
    if (game.screen === SCREEN_ESCAPED) return SCREEN_ESCAPED;
  }
  // Fallback: put the turkey on the doorstep of the forest and let it in.
  game.reset(21);
  game.screen = SCREEN_PLAY;
  game.turkey.invulnerableTimer = 10;
  game.world.scrollPx = (ESCAPE_DISTANCE - 2) * 9;
  game.world.distance = ESCAPE_DISTANCE - 2;
  let guard = 0;
  while (game.screen === SCREEN_PLAY && guard < 60 * 10) {
    game.simulate(SAMPLE, autopilot(game, true));
    guard += 1;
  }
  return game.screen === SCREEN_ESCAPED ? SCREEN_ESCAPED : SCREEN_CAUGHT;
}
