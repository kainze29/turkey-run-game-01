// All drawing: the turkey, the farmer, the farm, the barn, the kitchen,
// the HUD and the screens. Canvas 2D only, no images, no fonts from the
// network: the font stack is system fonts.
import { FIELD, PALETTE, STAGES, ESCAPE_DISTANCE, PLAYER } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export function titleButtons() {
  return {
    start: { x: 490, y: 470, w: 300, h: 64 },
    howto: { x: 490, y: 548, w: 300, h: 48 },
  };
}

export function endButtons() {
  return {
    restart: { x: 490, y: 520, w: 300, h: 64 },
  };
}

export function topButtons() {
  return {
    pause: { x: 1160, y: 14, w: 52, h: 40 },
    mute: { x: 1100, y: 14, w: 52, h: 40 },
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function textOutline(ctx, str, x, y, size, color, align = 'center') {
  ctx.font = `bold ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(43,26,18,0.9)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function skyGradient(ctx, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, stage.sky[0]);
  g.addColorStop(0.62, stage.sky[1]);
  g.addColorStop(1, '#2b1a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawSun(ctx, x, y) {
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(x, y, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.35)';
  ctx.beginPath();
  ctx.arc(x, y, 70, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  ctx.beginPath();
  ctx.arc(x, y, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 28 * s, y - 8 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 56 * s, y, 24 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, scroll, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  for (let x = 0; x <= FIELD.width; x += 40) {
    const y = FIELD.groundY - 60 - Math.sin((x + scroll * 0.3) * 0.006) * 34 - Math.sin((x + scroll * 0.3) * 0.0021) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
}

function drawFarmhouse(ctx, x) {
  ctx.fillStyle = '#a34a2a';
  ctx.fillRect(x, 430, 190, 130);
  ctx.fillStyle = '#5b2d18';
  ctx.beginPath();
  ctx.moveTo(x - 16, 432);
  ctx.lineTo(x + 95, 350);
  ctx.lineTo(x + 206, 432);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe1a8';
  ctx.fillRect(x + 30, 480, 34, 34);
  ctx.fillRect(x + 126, 480, 34, 34);
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(x + 80, 500, 34, 60);
}

function drawTree(ctx, x, y, s) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 6 * s, y, 12 * s, 60 * s);
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.arc(x, y - 18 * s, 44 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.arc(x - 26 * s, y - 4 * s, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 26 * s, y - 2 * s, 26 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarnInterior(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < FIELD.width; x += 160) {
    ctx.fillRect(x, 0, 26, FIELD.groundY);
  }
  ctx.fillStyle = 'rgba(255,200,120,0.12)';
  ctx.beginPath();
  ctx.moveTo(300, 0);
  ctx.lineTo(520, 0);
  ctx.lineTo(760, FIELD.groundY);
  ctx.lineTo(420, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(820, 0);
  ctx.lineTo(980, 0);
  ctx.lineTo(1160, FIELD.groundY);
  ctx.lineTo(940, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
}

function drawKitchen(ctx, scroll) {
  ctx.fillStyle = '#4a3a5e';
  ctx.fillRect(0, 0, FIELD.width, 190);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  for (let y = 24; y < 190; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  for (let x = 0; x < FIELD.width; x += 84) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 190);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe1a8';
  text(ctx, 'HAPPY', 840, 128, 30, '#ffe1a8', 'left');
  text(ctx, 'THANKSGIVING', 840, 164, 30, '#ffc53d', 'left');
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.arc(810, 146, 10, 0, Math.PI * 2);
  ctx.arc(1090, 146, 10, 0, Math.PI * 2);
  ctx.fill();
  // Hanging pans along the back wall, drifting slowly with the scroll.
  for (let x = 200 - (scroll * 0.25 % 1300); x < FIELD.width + 100; x += 320) {
    ctx.strokeStyle = '#2b1a12';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 190);
    ctx.lineTo(x, 216);
    ctx.stroke();
    ctx.fillStyle = '#6b6b72';
    ctx.beginPath();
    ctx.arc(x, 238, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b3b42';
    ctx.beginPath();
    ctx.arc(x, 238, 18, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBackground(ctx, stageIndex, scroll) {
  const stage = STAGES[stageIndex];
  skyGradient(ctx, stage);
  if (stageIndex === 0) {
    drawSun(ctx, 1080, 110);
    drawCloud(ctx, 220 - (scroll * 0.12) % 1400, 90, 1);
    drawCloud(ctx, 700 - (scroll * 0.12) % 1400, 150, 0.8);
    drawHills(ctx, scroll, '#7a4a21');
    drawFarmhouse(ctx, 900 - (scroll * 0.45) % 1600);
    drawTree(ctx, 200 - (scroll * 0.6) % 1500, 560, 1);
    drawTree(ctx, 1150 - (scroll * 0.6) % 1500, 566, 0.8);
  } else if (stageIndex === 1) {
    drawBarnInterior(ctx);
  } else {
    drawKitchen(ctx, scroll);
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let x = -((scroll * 1) % 90); x < FIELD.width; x += 90) {
    ctx.fillRect(x, FIELD.groundY + 30, 46, 6);
    ctx.fillRect(x + 20, FIELD.groundY + 62, 30, 5);
  }
  if (stageIndex === 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let x = -((scroll * 1) % 120); x < FIELD.width; x += 120) {
      ctx.fillRect(x, FIELD.groundY + 14, 120, 3);
    }
  }
}

export function drawTurkey(ctx, turkey, time) {
  if (!turkey.visible) return;
  const x = turkey.x;
  const y = turkey.y;
  const w = turkey.width;
  const h = turkey.height;
  const slide = turkey.state === 'slide';
  const dash = turkey.state === 'dash';
  const cycle = turkey.runCycle;
  const legSwing = turkey.onGround ? Math.sin(cycle) * 12 : 8;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  if (turkey.stumbleTimer > 0) ctx.rotate(Math.sin(time * 40) * 0.06);
  if (slide) ctx.scale(1.25, 0.62);
  if (dash) ctx.rotate(-0.12);
  // Tail fan.
  for (let i = 0; i < 5; i += 1) {
    const ang = -1.1 + i * 0.55;
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = PALETTE.turkeyTail[i];
    ctx.beginPath();
    ctx.ellipse(-26, -34, 12, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBreast;
  ctx.beginPath();
  ctx.ellipse(12, -26, 20, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing (flaps on double jump / dash).
  const flapAngle = turkey.flap > 0 ? -0.9 + Math.sin(time * 30) * 0.4 : -0.15 + Math.sin(cycle) * 0.08;
  ctx.save();
  ctx.translate(-6, -36);
  ctx.rotate(flapAngle);
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-14, 0, 20, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Head.
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(26, -62, 15, 0, Math.PI * 2);
  ctx.fill();
  // Eye (blinks).
  const blinking = turkey.blinkTimer < 0;
  ctx.fillStyle = '#2b1a12';
  if (blinking) ctx.fillRect(28, -64, 7, 2);
  else {
    ctx.beginPath();
    ctx.arc(31, -64, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Beak + wattle.
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(38, -64);
  ctx.lineTo(52, -59);
  ctx.lineTo(38, -55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(36, -50, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  const x = farmer.screenX;
  if (x < -160) return;
  const y = FIELD.groundY;
  const cycle = farmer.runCycle;
  const legSwing = Math.sin(cycle) * 13;
  ctx.save();
  ctx.translate(x + 40, y);
  if (farmer.searching) {
    // He stops, scratches his head, looks around.
    ctx.rotate(Math.sin(time * 2) * 0.03);
  }
  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body: shirt + overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -24, -104, 48, 56, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-24, -72, 48, 24);
  // Arms reaching forward.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(14, -92);
  ctx.lineTo(44, -76 + Math.sin(cycle) * 4);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(4, -122, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(4, -134, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -138, 20, 12, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Angry eyes + moustache.
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(12, -128);
  ctx.lineTo(20, -125);
  ctx.stroke();
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(8, -112, 18, 5);
  // Pitchfork in the reaching hand.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(46, -110);
  ctx.lineTo(46, -30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(38, -116);
  ctx.lineTo(38, -104);
  ctx.moveTo(46, -118);
  ctx.lineTo(46, -104);
  ctx.moveTo(54, -116);
  ctx.lineTo(54, -104);
  ctx.stroke();
  ctx.restore();
  // "!" when he is close.
  if (farmer.close && !farmer.searching) {
    const bob = Math.sin(time * 8) * 4;
    textOutline(ctx, '!', x + 40, FIELD.groundY - 190 + bob, 44, '#ffdd55');
  }
  if (farmer.searching) {
    textOutline(ctx, '?', x + 40, FIELD.groundY - 190, 40, '#ffe1a8');
  }
}

function drawFence(ctx, ob) {
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(ob.x, ob.y + 12, ob.w, 10);
  ctx.fillRect(ob.x, ob.y + 40, ob.w, 10);
  ctx.fillRect(ob.x + 6, ob.y, 10, ob.h);
  ctx.fillRect(ob.x + ob.w - 16, ob.y, 10, ob.h);
  ctx.fillStyle = '#a9713f';
  ctx.beginPath();
  ctx.moveTo(ob.x + 6, ob.y);
  ctx.lineTo(ob.x + 11, ob.y - 10);
  ctx.lineTo(ob.x + 16, ob.y);
  ctx.closePath();
  ctx.fill();
}

function drawHaybale(ctx, ob) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.h / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a9713f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.h / 2 - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.h / 2 - 18, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHaystack(ctx, ob) {
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath();
  ctx.moveTo(ob.x, ob.y + ob.h);
  ctx.quadraticCurveTo(ob.x + ob.w / 2, ob.y - 30, ob.x + ob.w, ob.y + ob.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a9713f';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(ob.x + 20 + i * 24, ob.y + ob.h - 8);
    ctx.quadraticCurveTo(ob.x + 26 + i * 24, ob.y + 30, ob.x + 30 + i * 24, ob.y + 4);
    ctx.stroke();
  }
  text(ctx, 'HIDE  [H]', ob.x + ob.w / 2, ob.y - 18, 15, '#fff8e7');
}

function drawOven(ctx, ob, time) {
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, ob.x, ob.y, ob.w, ob.h, 8);
  ctx.fill();
  ctx.fillStyle = '#2b2b30';
  roundRect(ctx, ob.x + 14, ob.y + 16, ob.w - 28, 52, 6);
  ctx.fill();
  // Flames inside the oven mouth.
  for (let i = 0; i < 3; i += 1) {
    const fx = ob.x + 34 + i * 40;
    const fh = 26 + Math.sin(time * 9 + i * 2) * 8;
    ctx.fillStyle = PALETTE.flame[i % 3];
    ctx.beginPath();
    ctx.ellipse(fx, ob.y + 60 - fh / 2, 13, fh / 2 + 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(ob.x + 20, ob.y + 78, ob.w - 40, 6);
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.arc(ob.x + ob.w - 22, ob.y + 96, 7, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'HOT!', ob.x + ob.w / 2, ob.y - 16, 16, '#ff9f1c');
}

function drawKnife(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.quadraticCurveTo(14, -20, 10, 6);
  ctx.lineTo(-10, 6);
  ctx.quadraticCurveTo(-14, -20, 0, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(-3, -44, 3, 40);
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -8, 6, 16, 26, 5);
  ctx.fill();
  ctx.restore();
}

export function drawObstacle(ctx, ob, time) {
  if (ob.x + ob.w < -40 || ob.x > FIELD.width + 80) return;
  if (ob.kind === 'fence') drawFence(ctx, ob);
  else if (ob.kind === 'haybale') drawHaybale(ctx, ob);
  else if (ob.kind === 'haystack') drawHaystack(ctx, ob);
  else if (ob.kind === 'oven') drawOven(ctx, ob, time);
  else if (ob.kind === 'pumpkin') {
    ctx.fillStyle = '#e8762b';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, 14, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5d8a3c';
    ctx.fillRect(ob.x + ob.w / 2 - 3, ob.y - 8, 6, 12);
  } else if (ob.kind === 'mud') {
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, FIELD.groundY - 4, ob.w / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2 - 20, FIELD.groundY - 6, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'MUD: SLOW!', ob.x + ob.w / 2, ob.y - 26, 14, '#ffe1a8');
  } else if (ob.kind === 'crate') {
    ctx.fillStyle = '#a9713f';
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
    ctx.strokeStyle = '#7a4a26';
    ctx.lineWidth = 4;
    ctx.strokeRect(ob.x + 3, ob.y + 3, ob.w - 6, ob.h - 6);
    ctx.beginPath();
    ctx.moveTo(ob.x, ob.y);
    ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
    ctx.moveTo(ob.x + ob.w, ob.y);
    ctx.lineTo(ob.x, ob.y + ob.h);
    ctx.stroke();
  } else if (ob.kind === 'barrel') {
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, 32, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, 32, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.kind === 'swingknife') {
    const len = 150;
    const tipX = ob.pivotX + Math.sin(ob.angle) * len;
    const tipY = ob.pivotY + Math.cos(ob.angle) * len;
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ob.pivotX, 0);
    ctx.lineTo(ob.pivotX, ob.pivotY);
    ctx.stroke();
    ctx.fillStyle = '#3b2416';
    ctx.beginPath();
    ctx.arc(ob.pivotX, ob.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4a26';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ob.pivotX, ob.pivotY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    drawKnife(ctx, tipX, tipY, ob.angle + Math.PI);
    text(ctx, 'SLIDE!', ob.pivotX, ob.pivotY + 170, 14, '#ffe1a8');
  } else if (ob.kind === 'fallknife') {
    if (ob.warn > 0) {
      ctx.fillStyle = 'rgba(255,80,80,0.35)';
      ctx.fillRect(ob.x - 8, FIELD.groundY - 130, 44, 130);
      text(ctx, '!', ob.x + 13, FIELD.groundY - 150, 30, '#ff5555');
    } else {
      drawKnife(ctx, ob.x + 13, ob.y + 46, ob.stuck ? 0 : Math.PI, 1);
    }
  } else if (ob.kind === 'pot') {
    ctx.fillStyle = '#3b3b42';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h - 8, 32, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(ob.x + 4, ob.y + 8, ob.w - 8, ob.h - 22);
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + 12, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 5 + p.x * 0.05) * 4;
  if (p.kind === 'corn') {
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 11, 16, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b7a3c';
    ctx.fillRect(p.x - 2, p.y + bob + 12, 4, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(p.x - 5, p.y + bob - 8, 2, 20);
    ctx.fillRect(p.x + 2, p.y + bob - 8, 2, 20);
  } else if (p.kind === 'feather') {
    ctx.fillStyle = PALETTE.feather;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 8, 18, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.fillRect(p.x - 1, p.y + bob - 10, 2, 26);
  } else if (p.kind === 'chili') {
    ctx.fillStyle = PALETTE.chili;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 9, 18, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b7a3c';
    ctx.fillRect(p.x + 6, p.y + bob - 20, 4, 8);
  }
}

export function drawParticles(ctx, particles) {
  for (const pt of particles) {
    if (pt.kind === 'ember') {
      ctx.fillStyle = `rgba(255,${140 + Math.floor(Math.random() * 80)},40,${Math.max(0, pt.life)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255,248,231,${Math.max(0, pt.life)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHearts(ctx, lives, x, y) {
  for (let i = 0; i < 3; i += 1) {
    const cx = x + i * 34;
    ctx.fillStyle = i < lives ? '#e4572e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(cx - 7, y, 8, 0, Math.PI * 2);
    ctx.arc(cx + 7, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 14, y + 2);
    ctx.lineTo(cx, y + 16);
    ctx.lineTo(cx + 14, y + 2);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawHUD(ctx, game) {
  // Top bar.
  ctx.fillStyle = 'rgba(43,26,18,0.72)';
  roundRect(ctx, 14, 12, 1060, 56, 12);
  ctx.fill();
  text(ctx, `SCORE ${game.score}`, 34, 40, 24, '#fff8e7', 'left');
  text(ctx, `${Math.floor(game.distance)}m / ${ESCAPE_DISTANCE}m`, 300, 40, 24, '#ffc53d', 'left');
  text(ctx, game.stageName, 560, 40, 24, '#ffe1a8', 'left');
  drawHearts(ctx, game.lives, 800, 40);
  text(ctx, `BEST ${game.best}`, 940, 40, 20, '#ffe1a8', 'left');
  // Distance progress bar.
  const frac = Math.min(1, game.distance / ESCAPE_DISTANCE);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 14, 76, 1060, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 14, 76, 1060 * frac, 10, 5);
  ctx.fill();
  // Farmer proximity: the red bar that means trouble.
  ctx.fillStyle = 'rgba(43,26,18,0.72)';
  roundRect(ctx, 14, 96, 300, 30, 8);
  ctx.fill();
  text(ctx, 'FARMER', 26, 111, 15, '#ffe1a8', 'left');
  const gapFrac = Math.min(1, game.farmerGap / 460);
  ctx.fillStyle = game.farmerGap <= 150 ? '#e4572e' : '#7fb069';
  roundRect(ctx, 110, 103, 180 * (1 - gapFrac), 16, 5);
  ctx.fill();
  if (game.farmerGap <= 150) {
    text(ctx, 'HE IS CLOSE!', 300, 111, 15, '#ff9f9f', 'left');
  }
  // Dash cooldown.
  if (game.dashCooldown > 0) {
    text(ctx, `DASH ${game.dashCooldown.toFixed(1)}s`, 500, 111, 15, '#ffe1a8', 'left');
  } else {
    text(ctx, 'DASH READY [SHIFT]', 500, 111, 15, '#7fb069', 'left');
  }
  // Buttons.
  const btns = topButtons();
  ctx.fillStyle = 'rgba(43,26,18,0.72)';
  roundRect(ctx, btns.pause.x, btns.pause.y, btns.pause.w, btns.pause.h, 8);
  ctx.fill();
  roundRect(ctx, btns.mute.x, btns.mute.y, btns.mute.w, btns.mute.h, 8);
  ctx.fill();
  text(ctx, game.paused ? '▶' : 'II', btns.pause.x + 26, btns.pause.y + 21, 20, '#fff8e7');
  text(ctx, game.muted ? '✕' : '♪', btns.mute.x + 26, btns.mute.y + 21, 20, '#fff8e7');
  // Stage banner flash.
  if (game.stageFlash > 0) {
    const a = Math.min(1, game.stageFlash);
    ctx.fillStyle = `rgba(43,26,18,${0.55 * a})`;
    ctx.fillRect(0, 300, FIELD.width, 90);
    textOutline(ctx, game.stageName, FIELD.width / 2, 330, 44, '#ffc53d');
    text(ctx, game.stageSubtitle, FIELD.width / 2, 368, 20, '#ffe1a8');
  }
  // Toast messages (corn, feather, chili, mud).
  if (game.toastTimer > 0) {
    ctx.globalAlpha = Math.min(1, game.toastTimer);
    textOutline(ctx, game.toast, FIELD.width / 2, 150, 30, '#fff8e7');
    ctx.globalAlpha = 1;
  }
}

export function drawTitle(ctx, game, time) {
  drawBackground(ctx, 0, game.titleScroll);
  // Big friendly turkey on the title screen.
  ctx.save();
  ctx.translate(640, 330);
  const bob = Math.sin(time * 2) * 6;
  ctx.translate(0, bob);
  ctx.scale(2.1, 2.1);
  for (let i = 0; i < 5; i += 1) {
    const ang = -1.1 + i * 0.55;
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = PALETTE.turkeyTail[i];
    ctx.beginPath();
    ctx.ellipse(-26, -34, 12, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBreast;
  ctx.beginPath();
  ctx.ellipse(12, -26, 20, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(26, -62, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath();
  ctx.arc(31, -64, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(38, -64);
  ctx.lineTo(52, -59);
  ctx.lineTo(38, -55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(36, -50, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Title block.
  textOutline(ctx, "TURKEY'S GREAT ESCAPE", 640, 92, 58, '#ffc53d');
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster. RUN, GOBBLE, HIDE!', 640, 140, 22, '#fff8e7');
  const btns = titleButtons();
  ctx.fillStyle = '#e4572e';
  roundRect(ctx, btns.start.x, btns.start.y, btns.start.w, btns.start.h, 14);
  ctx.fill();
  text(ctx, '▶  START THE RUN', btns.start.x + 150, btns.start.y + 33, 26, '#fff8e7');
  ctx.fillStyle = 'rgba(43,26,18,0.8)';
  roundRect(ctx, btns.howto.x, btns.howto.y, btns.howto.w, btns.howto.h, 12);
  ctx.fill();
  text(ctx, 'HOW TO PLAY', btns.howto.x + 150, btns.howto.y + 25, 20, '#ffe1a8');
  if (game.showHowto) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 340, 600, 600, 104, 12);
    ctx.fill();
    text(ctx, 'SPACE / CLICK: jump (twice in the air)    ↓ : slide', 640, 624, 18, '#fff8e7');
    text(ctx, 'SHIFT: dash    H near hay: hide    P: pause    M: mute', 640, 650, 18, '#fff8e7');
    text(ctx, 'Dodge fences, ovens and carving knives. Grab corn. Reach 1000m!', 640, 676, 18, '#ffc53d');
  } else {
    text(ctx, 'SPACE jump  •  ↓ slide  •  SHIFT dash  •  H hide in hay  •  reach 1000m to escape', 640, 636, 18, '#ffe1a8');
  }
  if (game.best > 0) text(ctx, `BEST SCORE: ${game.best}`, 640, 676, 20, '#ffc53d');
  text(ctx, 'An original game: art, sounds and music drawn and played by its own code.', 640, 706, 14, 'rgba(255,248,231,0.75)');
}

export function drawEnd(ctx, game, escaped) {
  ctx.fillStyle = escaped ? 'rgba(30,60,25,0.78)' : 'rgba(60,15,10,0.78)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 290, 110, 700, 470, 20);
  ctx.fill();
  if (escaped) {
    textOutline(ctx, 'ESCAPED!', 640, 180, 64, '#7fb069');
    text(ctx, 'You made it to the Freedom Forest. No Thanksgiving dinner today!', 640, 240, 22, '#fff8e7');
    text(ctx, 'The farmer is still looking in the haystacks.', 640, 272, 20, '#ffe1a8');
  } else {
    textOutline(ctx, 'CAUGHT!', 640, 180, 64, '#e4572e');
    text(ctx, 'The farmer got you. The oven was already warm...', 640, 240, 22, '#fff8e7');
    text(ctx, 'But a turkey never gives up. Run again!', 640, 272, 20, '#ffe1a8');
  }
  text(ctx, `SCORE  ${game.score}`, 640, 340, 30, '#ffc53d');
  text(ctx, `DISTANCE  ${Math.floor(game.distance)}m of ${ESCAPE_DISTANCE}m`, 640, 382, 24, '#fff8e7');
  text(ctx, `CORN  ${game.corn}      BEST  ${game.best}`, 640, 420, 24, '#ffe1a8');
  text(ctx, `TIME  ${game.timeSeconds.toFixed(1)}s      STAGE REACHED  ${game.stageName}`, 640, 454, 20, '#ffe1a8');
  const btns = endButtons();
  ctx.fillStyle = '#e4572e';
  roundRect(ctx, btns.restart.x, btns.restart.y, btns.restart.w, btns.restart.h, 14);
  ctx.fill();
  text(ctx, '↻  RUN AGAIN  (R)', btns.restart.x + 150, btns.restart.y + 33, 24, '#fff8e7');
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20,12,8,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  textOutline(ctx, 'PAUSED', 640, 330, 60, '#ffc53d');
  text(ctx, 'Press P or click II to keep running', 640, 390, 22, '#fff8e7');
}
