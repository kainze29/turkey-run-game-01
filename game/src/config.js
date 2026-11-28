// Every tuning number and colour for Turkey's Great Escape, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Metres the turkey must cover to reach the Freedom Forest. */
export const ESCAPE_DISTANCE = 1000;

export const PLAYER = {
  x: 300,
  width: 86,
  height: 78,
  slideHeight: 44,
  gravity: 2600,
  jumpVelocity: -880,
  doubleJumpVelocity: -760,
  dashSpeed: 620,
  dashSeconds: 0.35,
  dashCooldown: 2.2,
  hideSeconds: 2.0,
  invulnerable: 1.6,
};

export const LIVES = 3;

/** Farmer chase tuning: gap is in pixels between farmer and turkey. */
export const FARMER = {
  startGap: 340,
  catchGap: 26,
  gainOnStumble: 95,
  gainOnKnifeHit: 70,
  lossOnCorn: 14,
  lossOnDash: 26,
  lossOnHide: 130,
  warnGap: 150,
  baseApproach: 14,
  maxGap: 460,
};

/** Scroll speed (px/s) grows with stage; metres are px / PX_PER_METRE. */
export const PX_PER_METRE = 9;
export const SPEED = { base: 330, perStage: 55, max: 560 };

export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 300, sky: ['#f7b267', '#f4845f'], ground: '#8a5a2b' },
  { name: 'THE BARN', from: 300, to: 650, sky: ['#7a4a2b', '#4a2c1c'], ground: '#6b4423' },
  { name: 'THE KITCHEN', from: 650, to: 1000, sky: ['#6b4a7a', '#453055'], ground: '#5d4037' },
];

export const PALETTE = {
  text: '#fff8e7',
  muted: '#ffe1a8',
  dark: '#2b1a12',
  panel: 'rgba(43,26,18,0.82)',
  gold: '#ffc53d',
  red: '#e4572e',
  green: '#7fb069',
  turkeyBody: '#8a5a2b',
  turkeyBreast: '#c68b4e',
  turkeyTail: ['#b5651d', '#d2691e', '#e8a33c', '#a0522d', '#7a3b12'],
  turkeyHead: '#e8e0d0',
  wattle: '#e4572e',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3b4a6b',
  farmerSkin: '#f2c094',
  knifeBlade: '#d7dde8',
  knifeHandle: '#5b3a1e',
  ovenBody: '#4b4b52',
  flame: ['#ffdd55', '#ff9f1c', '#e4572e'],
  corn: '#ffd23f',
  feather: '#ffd700',
  chili: '#e4572e',
};
