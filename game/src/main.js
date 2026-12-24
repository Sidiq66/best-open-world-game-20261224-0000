// Embermere Vale — The Lantern Courier.
// An open-world errand across one big valley: harbour, pine forest, marigold
// fields, amber ruins and a snowy beacon peak, crossed on foot or by moth-cart.
// Six deliveries chain the landmarks together; the map, minimap and golden
// route dots always show where the round leads next.

import { WORLD, LANDMARKS, landmarkById, NPCS, QUESTS, DISTRICTS, isWater, scatterDecor, scatterMoths, mulberry } from './world.js';
import { paintGround, GROUND_SCALE, drawDecor, drawLandmark, drawPerson, drawCart, drawMoth, drawBird, roundRectPath } from './art.js';
import { ValeAudio } from './audio.js';

const VIEW_W = 1280, VIEW_H = 720;
const canvas = document.getElementById('game');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const SEED = Number(params.get('seed') || 7);
const SHOT = params.get('shot');
const rng = mulberry(SEED * 7919 + 13);

const ground = paintGround(SEED);
const decor = scatterDecor(SEED);
const colliders = decor
  .filter((d) => ['house', 'pine', 'oak', 'snowpine', 'palm', 'cactus', 'rock'].includes(d.kind))
  .map((d) => ({ x: d.x, y: d.y - 6, r: (d.kind === 'house' ? 46 : 20) * d.s }));
const audio = new ValeAudio();

const state = {
  mode: 'title', // title | play | win
  paused: false, help: false, mapOpen: false,
  t: 0, dayT: 0.34, elapsed: 0,
  cam: { x: 760, y: 2280 },
  player: { x: 700, y: 2380, vx: 0, vy: 0, facing: 1, walk: 0, moving: false, stamina: 1 },
  cart: { x: 792, y: 2462, angle: -0.35, speed: 0, wheel: 0 },
  driving: false,
  quest: 0, phase: 'pickup', // pickup at giver, then deliver to destination
  coins: 0, moths: 0, score: 0,
  dialogue: null, toast: null, toastT: 0,
  waypoint: null, beaconLit: false,
  particles: [], birds: [], clouds: [],
  npcs: NPCS.map((n, i) => ({ ...n, homeX: n.x, homeY: n.y, phase: i * 1.7, line: 0 })),
  mothList: scatterMoths(SEED),
  stepT: 0, rainT: 0, finishedAt: 0,
};
for (let i = 0; i < 9; i++) {
  state.birds.push({ x: rng() * WORLD.w, y: 200 + rng() * 2200, vx: 26 + rng() * 30, phase: rng() * 9 });
}
for (let i = 0; i < 12; i++) {
  state.clouds.push({ x: rng() * WORLD.w, y: rng() * WORLD.h, r: 180 + rng() * 260, vx: 7 + rng() * 9 });
}

const keys = new Set();
let mouse = { x: 0, y: 0, clicked: false };

function objective() {
  const q = QUESTS[state.quest];
  if (!q || state.phase === 'done') return null;
  return landmarkById(state.phase === 'pickup' ? q.from : q.to);
}

function toast(text) { state.toast = text; state.toastT = 4.2; }

function say(name, text, hue) {
  state.dialogue = { name, text, hue: hue || '#e86a4a' };
  audio.talk();
}

function burst(x, y, colours, n, speed, life, size, gravity = 0) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, v = speed * (0.35 + rng() * 0.85);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.25,
      life: life * (0.6 + rng() * 0.7), maxLife: life,
      colour: colours[(rng() * colours.length) | 0], size: size * (0.6 + rng() * 0.9), gravity,
    });
  }
}

function startGame() {
  state.mode = 'play';
  audio.ensure();
  toast('Talk to Mara at Lantern Harbour — press E');
}

function restart() {
  const keepMode = 'play';
  state.mode = keepMode; state.paused = false; state.mapOpen = false; state.help = false;
  state.elapsed = 0; state.dayT = 0.34;
  state.player = { x: 700, y: 2380, vx: 0, vy: 0, facing: 1, walk: 0, moving: false, stamina: 1 };
  state.cart = { x: 792, y: 2462, angle: -0.35, speed: 0, wheel: 0 };
  state.driving = false; state.quest = 0; state.phase = 'pickup';
  state.coins = 0; state.moths = 0; state.score = 0; state.beaconLit = false;
  state.dialogue = null; state.waypoint = null; state.particles = [];
  state.mothList = scatterMoths(SEED);
  toast('A new round begins at Lantern Harbour');
}

// Talking to the objective landmark advances the round.
function interact() {
  const p = state.player;
  const target = objective();
  if (target && Math.hypot(p.x - target.x, p.y - target.y) < 215 && !state.driving) {
    const q = QUESTS[state.quest];
    if (state.phase === 'pickup') {
      state.phase = 'deliver';
      say(q.giver, q.ask);
      toast(`New task: ${q.title} — follow the golden route`);
    } else {
      state.coins += q.reward;
      state.score += q.reward * 10;
      audio.questDone(); audio.coin();
      burst(target.x, target.y - 90, ['#ffd34d', '#ff8fb0', '#7fd8a4', '#8fd0e8'], 46, 210, 1.1, 6, 160);
      const giverNpc = state.npcs.find((n) => Math.hypot(n.x - target.x, n.y - target.y) < 320);
      say(giverNpc ? giverNpc.name : target.name, q.done, giverNpc ? giverNpc.hue : '#e86a4a');
      if (state.quest === QUESTS.length - 1) {
        state.phase = 'done';
        state.beaconLit = true;
        state.finishedAt = state.elapsed;
        audio.beaconLit();
        burst(target.x, target.y - 210, ['#ffd34d', '#fff3b0', '#ff9d2e'], 130, 340, 1.9, 7, 120);
        setTimeout(() => { if (state.mode === 'play') state.mode = 'win'; }, SHOT ? 0 : 2600);
        toast('The Beacon of the Vale is lit!');
      } else {
        state.quest += 1;
        state.phase = 'pickup';
        toast(`Delivered! +${q.reward} coins — next errand awaits here`);
      }
    }
    return;
  }
  const npc = state.npcs.find((n) => Math.hypot(p.x - n.x, p.y - n.y) < 110);
  if (npc && !state.driving) {
    say(npc.name, npc.lines[npc.line % npc.lines.length], npc.hue);
    npc.line += 1;
    return;
  }
  if (state.dialogue) state.dialogue = null;
}

function toggleCart() {
  const p = state.player, c = state.cart;
  if (state.driving) {
    state.driving = false;
    p.x = c.x + Math.cos(c.angle + Math.PI / 2) * 62;
    p.y = c.y + Math.sin(c.angle + Math.PI / 2) * 62;
    if (isWater(p.x, p.y)) { p.x = c.x - Math.cos(c.angle) * 80; p.y = c.y - Math.sin(c.angle) * 80; }
    toast('You hop out of the moth-cart');
    audio.bump();
  } else if (Math.hypot(p.x - c.x, p.y - c.y) < 120) {
    state.driving = true;
    state.dialogue = null;
    toast('Driving the moth-cart — WASD to drive, F to hop out, SPACE to honk');
    audio.horn();
  } else {
    toast('The moth-cart is too far away');
  }
}

function blockedAt(x, y, radius) {
  if (x < 50 || y < 50 || x > WORLD.w - 50 || y > WORLD.h - 40) return true;
  if (isWater(x, y)) return true;
  for (const c of colliders) {
    if (Math.abs(c.x - x) < 130 && Math.abs(c.y - y) < 130) {
      if (Math.hypot(c.x - x, c.y - y) < c.r + radius) return true;
    }
  }
  return false;
}

function moveEntity(e, dx, dy, radius) {
  // If somehow already overlapping a collider, always allow moving out of it.
  const stuck = blockedAt(e.x, e.y, radius);
  if (stuck || !blockedAt(e.x + dx, e.y, radius)) e.x += dx;
  else if (Math.abs(dx) > 2 && state.driving) audio.bump();
  if (stuck || !blockedAt(e.x, e.y + dy, radius)) e.y += dy;
}

function update(dt) {
  state.t += dt;
  if (state.mode !== 'play' || state.paused || state.mapOpen) {
    updateAmbient(dt);
    return;
  }
  state.elapsed += dt;
  state.dayT = (state.dayT + dt / 420) % 1; // a full day in seven minutes
  if (state.toastT > 0) state.toastT -= dt;
  const p = state.player, c = state.cart;

  const left = keys.has('a') || keys.has('arrowleft');
  const right = keys.has('d') || keys.has('arrowright');
  const up = keys.has('w') || keys.has('arrowup');
  const down = keys.has('s') || keys.has('arrowdown');

  if (state.driving) {
    const accel = (up ? 430 : 0) + (down ? -260 : 0);
    c.speed += accel * dt;
    c.speed -= c.speed * 0.9 * dt;
    c.speed = Math.max(-190, Math.min(470, c.speed));
    const steer = (left ? -1 : 0) + (right ? 1 : 0);
    if (Math.abs(c.speed) > 12) c.angle += steer * 1.85 * dt * Math.sign(c.speed) * Math.min(1, Math.abs(c.speed) / 190);
    const dx = Math.cos(c.angle) * c.speed * dt;
    const dy = Math.sin(c.angle) * c.speed * dt;
    const beforeX = c.x, beforeY = c.y;
    moveEntity(c, dx, dy, 30);
    if (Math.hypot(c.x - beforeX, c.y - beforeY) < Math.abs(c.speed) * dt * 0.35 && Math.abs(c.speed) > 90) c.speed *= 0.45;
    c.wheel += (c.speed * dt) / 15;
    p.x = c.x; p.y = c.y; p.moving = Math.abs(c.speed) > 20;
    if (Math.abs(c.speed) > 130 && rng() < 0.75) {
      state.particles.push({
        x: c.x - Math.cos(c.angle) * 52 + (rng() - 0.5) * 34,
        y: c.y - Math.sin(c.angle) * 52 + (rng() - 0.5) * 34,
        vx: -Math.cos(c.angle) * 40, vy: -24 - rng() * 30,
        life: 0.75, maxLife: 0.75, colour: 'rgba(222,200,155,0.75)', size: 8 + rng() * 9, gravity: -30,
      });
    }
    audio.update(dt, true, Math.abs(c.speed) / 470);
  } else {
    let mx = (right ? 1 : 0) - (left ? 1 : 0);
    let my = (down ? 1 : 0) - (up ? 1 : 0);
    const len = Math.hypot(mx, my) || 1;
    mx /= len; my /= len;
    const sprinting = (keys.has('shift')) && p.stamina > 0.03 && (mx || my);
    const speed = sprinting ? 335 : 218;
    p.stamina = Math.max(0, Math.min(1, p.stamina + (sprinting ? -dt * 0.34 : dt * 0.22)));
    p.moving = Boolean(mx || my);
    if (p.moving) {
      moveEntity(p, mx * speed * dt, my * speed * dt, 17);
      if (mx !== 0) p.facing = mx > 0 ? 1 : -1;
      p.walk += dt * (sprinting ? 13.5 : 10);
      state.stepT -= dt;
      if (state.stepT <= 0) { audio.step(); state.stepT = sprinting ? 0.24 : 0.34; }
      state.dialogue = state.dialogue && Math.hypot(p.x - (objective()?.x ?? 0), p.y - (objective()?.y ?? 0)) < 260 ? state.dialogue : null;
    }
    audio.update(dt, false, 0);
  }

  // Glowmoth pickups.
  for (const m of state.mothList) {
    if (!m.got && Math.hypot(p.x - m.x, p.y - m.y) < 52) {
      m.got = true; state.moths += 1; state.score += 25;
      audio.pickup();
      burst(m.x, m.y, ['#ffe9a0', '#ffd34d', '#fff3b0'], 18, 130, 0.8, 5, -40);
      toast(`Glowmoth ${state.moths} of 40 gathered`);
    }
  }
  // Waypoint arrival.
  if (state.waypoint && Math.hypot(p.x - state.waypoint.x, p.y - state.waypoint.y) < 46) {
    state.waypoint = null; audio.pickup(); toast('Waypoint reached');
  }
  updateAmbient(dt);

  // Camera follows the courier (or cart), clamped to the vale.
  const tx = state.driving ? c.x : p.x, ty = state.driving ? c.y : p.y;
  state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 4.2);
  state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 4.2);
  state.cam.x = Math.max(VIEW_W / 2 - 130, Math.min(WORLD.w - VIEW_W / 2 + 130, state.cam.x));
  state.cam.y = Math.max(VIEW_H / 2 - 110, Math.min(WORLD.h - VIEW_H / 2 + 110, state.cam.y));
}

function updateAmbient(dt) {
  for (const b of state.birds) {
    b.x += b.vx * dt; b.y += Math.sin(state.t * 0.9 + b.phase) * 9 * dt;
    if (b.x > WORLD.w + 80) { b.x = -80; b.y = 200 + rng() * 2200; }
  }
  for (const cl of state.clouds) {
    cl.x += cl.vx * dt;
    if (cl.x - cl.r > WORLD.w) cl.x = -cl.r;
  }
  for (const n of state.npcs) {
    n.x = n.homeX + Math.sin(state.t * 0.32 + n.phase) * 46;
    n.y = n.homeY + Math.cos(state.t * 0.27 + n.phase) * 30;
  }
  for (const pt of state.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += (pt.gravity || 0) * dt;
    pt.vx *= 0.985;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
}

// 0 at noon, 1 deep night; drives tints, lamps and stars.
function duskFactor() {
  const d = state.dayT;
  if (d < 0.42) return 0;
  if (d < 0.58) return (d - 0.42) / 0.16;
  if (d < 0.86) return 1;
  return Math.max(0, 1 - (d - 0.86) / 0.14);
}

function clockLabel() {
  const hours = 6 + state.dayT * 24;
  const h = Math.floor(hours) % 24, m = Math.floor((hours % 1) * 60);
  const names = h < 7 ? 'Dawn' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : h < 20 ? 'Dusk' : 'Night';
  return `${names} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function panel(x, y, w, h, fill = 'rgba(38,32,24,0.82)') {
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,130,0.75)'; ctx.lineWidth = 2.4; ctx.stroke();
}

function drawWorld() {
  const camX = state.cam.x - VIEW_W / 2, camY = state.cam.y - VIEW_H / 2;
  const dusk = duskFactor();
  ctx.fillStyle = '#79b657'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.drawImage(ground, camX * GROUND_SCALE, camY * GROUND_SCALE, VIEW_W * GROUND_SCALE, VIEW_H * GROUND_SCALE, 0, 0, VIEW_W, VIEW_H);

  ctx.save();
  ctx.translate(-camX, -camY);

  // Golden route dots from the courier toward the objective.
  const target = objective();
  const p = state.player;
  if (target && state.mode === 'play') {
    const dist = Math.hypot(target.x - p.x, target.y - p.y);
    const steps = Math.min(26, Math.floor(dist / 92));
    for (let i = 1; i <= steps; i++) {
      const f = (i * 92) / dist;
      const x = p.x + (target.x - p.x) * f, y = p.y + (target.y - p.y) * f;
      const pulse = 0.65 + Math.sin(state.t * 4 - i * 0.7) * 0.35;
      ctx.fillStyle = `rgba(255,196,64,${0.85 * pulse})`;
      ctx.beginPath(); ctx.arc(x, y, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,248,220,0.95)';
      ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.waypoint) {
    const w = state.waypoint;
    ctx.strokeStyle = '#8fd0e8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(w.x, w.y, 26 + Math.sin(state.t * 5) * 5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8fd0e8';
    ctx.beginPath(); ctx.moveTo(w.x, w.y - 58); ctx.lineTo(w.x + 30, w.y - 46); ctx.lineTo(w.x, w.y - 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#33404f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x, w.y - 58); ctx.stroke();
  }

  // Everything with height, painter-sorted by y.
  const drawables = [];
  for (const d of decor) {
    if (d.x > camX - 170 && d.x < camX + VIEW_W + 170 && d.y > camY - 220 && d.y < camY + VIEW_H + 170) {
      drawables.push({ y: d.y, draw: () => drawDecor(ctx, d, state.t, dusk) });
    }
  }
  for (const l of LANDMARKS) {
    if (l.x > camX - 460 && l.x < camX + VIEW_W + 460 && l.y > camY - 460 && l.y < camY + VIEW_H + 460) {
      drawables.push({ y: l.y + 86, draw: () => drawLandmark(ctx, l, state.t, dusk, state.beaconLit) });
    }
  }
  for (const n of state.npcs) {
    drawables.push({
      y: n.y,
      draw: () => {
        drawPerson(ctx, n.x, n.y, { coat: n.hue, walk: Math.sin(state.t * 0.32 + n.phase) * 2.4, facing: Math.cos(state.t * 0.32 + n.phase) > 0 ? 1 : -1, scale: 1.06, hat: n.hue });
        namePlate(n.x, n.y - 128, n.name, 'rgba(38,32,24,0.72)');
      },
    });
  }
  drawables.push({ y: state.cart.y + 8, draw: () => drawCart(ctx, state.cart.x, state.cart.y, state.cart.angle, state.cart.wheel, state.driving, state.t) });
  if (!state.driving) {
    drawables.push({
      y: p.y,
      draw: () => drawPerson(ctx, p.x, p.y, {
        coat: '#e86a4a', walk: p.moving ? p.walk : 0.4, facing: p.facing, scale: 1.22, satchel: true, hat: '#ffd34d',
      }),
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // Glowmoths.
  for (const m of state.mothList) {
    if (!m.got && m.x > camX - 60 && m.x < camX + VIEW_W + 60 && m.y > camY - 60 && m.y < camY + VIEW_H + 60) {
      drawMoth(ctx, m.x, m.y, state.t, m.phase);
    }
  }
  // Objective pin: a bobbing golden marker with a light beam.
  if (target && state.mode === 'play') {
    const bobY = Math.sin(state.t * 3.2) * 9;
    const beam = ctx.createLinearGradient(0, target.y - 330, 0, target.y);
    beam.addColorStop(0, 'rgba(255,214,110,0)');
    beam.addColorStop(1, 'rgba(255,214,110,0.4)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(target.x - 16, target.y); ctx.lineTo(target.x - 44, target.y - 330);
    ctx.lineTo(target.x + 44, target.y - 330); ctx.lineTo(target.x + 16, target.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffc440';
    ctx.beginPath();
    ctx.arc(target.x, target.y - 196 + bobY, 27, 0, Math.PI * 2);
    ctx.moveTo(target.x - 17, target.y - 178 + bobY);
    ctx.lineTo(target.x + 17, target.y - 178 + bobY);
    ctx.lineTo(target.x, target.y - 138 + bobY);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 32px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', target.x, target.y - 195 + bobY);
    namePlate(target.x, target.y - 252 + bobY, target.name, 'rgba(122,74,18,0.88)');
  }
  // Landmark name signs when near.
  for (const l of LANDMARKS) {
    if (l !== target && Math.hypot(l.x - p.x, l.y - p.y) < 780) {
      namePlate(l.x, l.y - 238, l.name, 'rgba(38,32,24,0.66)');
    }
  }
  // Particles, cloud shadows, birds.
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
    ctx.fillStyle = pt.colour;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const cl of state.clouds) {
    ctx.fillStyle = 'rgba(40,70,50,0.13)';
    ctx.beginPath(); ctx.ellipse(cl.x, cl.y, cl.r, cl.r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of state.birds) {
    if (b.x > camX - 60 && b.x < camX + VIEW_W + 60 && b.y > camY - 60 && b.y < camY + VIEW_H + 60) {
      drawBird(ctx, b.x, b.y, state.t, b.phase);
    }
  }
  ctx.restore();

  // Day-night tint and vignette.
  if (dusk > 0.02) {
    ctx.fillStyle = `rgba(24,28,68,${dusk * 0.34})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = `rgba(255,150,70,${Math.sin(Math.min(1, dusk) * Math.PI) * 0.12})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (dusk > 0.55) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      const starRnd = mulberry(4242);
      for (let i = 0; i < 90; i++) {
        const sx = starRnd() * VIEW_W, sy = starRnd() * VIEW_H * 0.5;
        ctx.globalAlpha = (dusk - 0.55) * (0.5 + starRnd() * 0.5);
        ctx.fillRect(sx, sy, 2.4, 2.4);
      }
      ctx.globalAlpha = 1;
    }
  }
  const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.52, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.98);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(20,26,18,0.3)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function namePlate(x, y, text, fill) {
  ctx.font = 'bold 19px Georgia, serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = fill;
  roundRectPath(ctx, x - w / 2, y - 16, w, 32, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,130,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff8e6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

function drawMinimap(x, y, w, h) {
  panel(x - 8, y - 8, w + 16, h + 40);
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 9); ctx.clip();
  ctx.drawImage(ground, x, y, w, h);
  const sx = (wx) => x + (wx / WORLD.w) * w;
  const sy = (wy) => y + (wy / WORLD.h) * h;
  // Route: dashed golden line courier -> objective.
  const target = objective();
  if (target) {
    ctx.strokeStyle = '#ffc440'; ctx.lineWidth = 3.4; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(sx(state.player.x), sy(state.player.y));
    ctx.lineTo(sx(target.x), sy(target.y)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffc440';
    ctx.beginPath(); ctx.arc(sx(target.x), sy(target.y), 7 + Math.sin(state.t * 5) * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 2; ctx.stroke();
  }
  for (const l of LANDMARKS) {
    ctx.fillStyle = '#fff8e6';
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,45,25,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  if (state.waypoint) {
    ctx.fillStyle = '#8fd0e8';
    ctx.beginPath(); ctx.arc(sx(state.waypoint.x), sy(state.waypoint.y), 5, 0, Math.PI * 2); ctx.fill();
  }
  // Cart and courier arrows.
  ctx.fillStyle = '#2e8b8b';
  ctx.beginPath(); ctx.arc(sx(state.cart.x), sy(state.cart.y), 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(sx(state.player.x), sy(state.player.y));
  ctx.rotate(state.driving ? state.cart.angle : (state.player.facing > 0 ? 0 : Math.PI));
  ctx.fillStyle = '#e86a4a';
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -6.5); ctx.lineTo(-7, 6.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('EMBERMERE VALE  ·  M = MAP', x + w / 2, y + h + 17);
}

function drawHUD() {
  const q = QUESTS[state.quest];
  const target = objective();
  // Task panel, top-left.
  panel(18, 16, 392, 118);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffc440';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`TASK ${Math.min(state.quest + 1, 6)} OF 6`, 38, 44);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(q ? q.title : 'The round is complete', 38, 76);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  if (target) {
    const dist = Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10);
    ctx.fillText(`${state.phase === 'pickup' ? 'Collect at' : 'Deliver to'} ${target.name} · ${dist} m`, 38, 106);
  }
  // Quest progress pips.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < state.quest ? '#7fd8a4' : i === state.quest ? '#ffc440' : 'rgba(255,248,230,0.3)';
    ctx.beginPath(); ctx.arc(322 + i * 15, 40, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  drawMinimap(VIEW_W - 282, 24, 250, 179);

  // Bottom-left: hearts, stamina, coins, moths, score.
  panel(18, VIEW_H - 92, 404, 76);
  for (let i = 0; i < 5; i++) {
    const hx = 46 + i * 34, hy = VIEW_H - 62;
    ctx.fillStyle = '#e8546a';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 15, hy - 4, hx - 7, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 7, hy - 16, hx + 15, hy - 4, hx, hy + 10);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,248,230,0.25)';
  roundRectPath(ctx, 222, VIEW_H - 74, 148, 15, 7); ctx.fill();
  ctx.fillStyle = state.player.stamina > 0.25 ? '#7fd8a4' : '#e8862e';
  roundRectPath(ctx, 222, VIEW_H - 74, 148 * state.player.stamina, 15, 7); ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(`Coins ${state.coins}`, 36, VIEW_H - 28);
  ctx.fillText(`Glowmoths ${state.moths}/40`, 148, VIEW_H - 28);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`Score ${state.score}`, 312, VIEW_H - 28);

  // Bottom-right: clock and control hints.
  panel(VIEW_W - 402, VIEW_H - 92, 384, 76);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(`${clockLabel()}${state.driving ? `  ·  ${Math.round(Math.abs(state.cart.speed) * 0.14)} km/h` : ''}`, VIEW_W - 40, VIEW_H - 60);
  ctx.font = '16.5px Georgia, serif'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText(state.driving ? 'WASD drive · F hop out · SPACE honk · M map' : 'WASD walk · SHIFT run · E talk · F cart · M map', VIEW_W - 40, VIEW_H - 30);
  ctx.textAlign = 'left';

  // Context prompt.
  const p = state.player;
  let prompt = null;
  if (!state.driving && target && Math.hypot(p.x - target.x, p.y - target.y) < 215) {
    prompt = state.phase === 'pickup' ? `E — collect the parcel at ${target.name}` : `E — deliver at ${target.name}`;
  } else if (!state.driving && Math.hypot(p.x - state.cart.x, p.y - state.cart.y) < 120) {
    prompt = 'F — drive the moth-cart';
  } else if (!state.driving) {
    const npc = state.npcs.find((n) => Math.hypot(p.x - n.x, p.y - n.y) < 110);
    if (npc) prompt = `E — talk to ${npc.name}`;
  }
  if (prompt && !state.dialogue) {
    ctx.font = 'bold 21px Georgia, serif';
    const w = ctx.measureText(prompt).width + 44;
    panel(VIEW_W / 2 - w / 2, VIEW_H - 168, w, 46, 'rgba(122,74,18,0.9)');
    ctx.fillStyle = '#fff8e6'; ctx.textAlign = 'center';
    ctx.fillText(prompt, VIEW_W / 2, VIEW_H - 137);
    ctx.textAlign = 'left';
  }
  // Off-screen objective arrow.
  if (target) {
    const camX = state.cam.x - VIEW_W / 2, camY = state.cam.y - VIEW_H / 2;
    const sxp = target.x - camX, syp = target.y - camY;
    if (sxp < 40 || sxp > VIEW_W - 40 || syp < 40 || syp > VIEW_H - 40) {
      const ang = Math.atan2(syp - VIEW_H / 2, sxp - VIEW_W / 2);
      const ax = VIEW_W / 2 + Math.cos(ang) * (VIEW_W / 2 - 86);
      const ay = VIEW_H / 2 + Math.sin(ang) * (VIEW_H / 2 - 86);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang);
      ctx.fillStyle = '#ffc440';
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-16, -17); ctx.lineTo(-8, 0); ctx.lineTo(-16, 17); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }
  }
  if (state.toast && state.toastT > 0) {
    ctx.font = 'bold 20px Georgia, serif';
    const w = ctx.measureText(state.toast).width + 48;
    ctx.globalAlpha = Math.min(1, state.toastT);
    panel(VIEW_W / 2 - w / 2, 150, w, 44);
    ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW_W / 2, 179);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  if (state.dialogue) drawDialogue();
}

function drawDialogue() {
  const d = state.dialogue;
  panel(190, VIEW_H - 238, VIEW_W - 380, 128, 'rgba(255,248,230,0.96)');
  ctx.fillStyle = d.hue;
  ctx.beginPath(); ctx.arc(258, VIEW_H - 174, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(258, VIEW_H - 184, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(258, VIEW_H - 192, 19, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#33404f';
  ctx.beginPath(); ctx.arc(251, VIEW_H - 184, 2.6, 0, Math.PI * 2); ctx.arc(265, VIEW_H - 184, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b5523c'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(258, VIEW_H - 176, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#7a4a18';
  ctx.font = 'bold 23px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(d.name, 316, VIEW_H - 196);
  ctx.fillStyle = '#3a3226';
  ctx.font = '21px Georgia, serif';
  wrapText(d.text, 316, VIEW_H - 164, VIEW_W - 380 - 170, 28);
  ctx.fillStyle = '#8a7a5a'; ctx.font = 'italic 16px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText('E / click to continue', VIEW_W - 222, VIEW_H - 126);
  ctx.textAlign = 'left';
}

function wrapText(text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lineH; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function drawFullMap() {
  ctx.fillStyle = 'rgba(24,20,14,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const mx = 90, my = 52, mw = 880, mh = 616;
  ctx.fillStyle = '#f3e3bc';
  roundRectPath(ctx, mx - 14, my - 14, mw + 300, mh + 28, 20); ctx.fill();
  ctx.strokeStyle = '#a37c46'; ctx.lineWidth = 5; ctx.stroke();
  ctx.save();
  roundRectPath(ctx, mx, my, mw, mh, 12); ctx.clip();
  ctx.drawImage(ground, mx, my, mw, mh);
  const sx = (wx) => mx + (wx / WORLD.w) * mw;
  const sy = (wy) => my + (wy / WORLD.h) * mh;
  for (const d of DISTRICTS) {
    ctx.font = 'italic bold 21px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,248,230,0.92)';
    const w = ctx.measureText(d.name).width + 20;
    roundRectPath(ctx, sx(d.x) - w / 2, sy(d.y) - 15, w, 30, 9); ctx.fill();
    ctx.fillStyle = '#5a4326';
    ctx.fillText(d.name, sx(d.x), sy(d.y) + 7);
  }
  const target = objective();
  if (target) {
    ctx.strokeStyle = '#e8862e'; ctx.lineWidth = 5; ctx.setLineDash([13, 10]);
    ctx.beginPath(); ctx.moveTo(sx(state.player.x), sy(state.player.y));
    const midX = (sx(state.player.x) + sx(target.x)) / 2;
    const midY = (sy(state.player.y) + sy(target.y)) / 2 - 46;
    ctx.quadraticCurveTo(midX, midY, sx(target.x), sy(target.y));
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    const isTarget = target && l.id === target.id;
    ctx.fillStyle = isTarget ? '#ffc440' : '#fff8e6';
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), isTarget ? 13 : 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a18'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#7a4a18'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(isTarget ? '!' : '★', sx(l.x), sy(l.y) + 6);
    ctx.font = 'bold 17.5px Georgia, serif';
    const w = ctx.measureText(l.name).width + 16;
    ctx.fillStyle = isTarget ? 'rgba(255,196,64,0.95)' : 'rgba(255,248,230,0.92)';
    roundRectPath(ctx, sx(l.x) - w / 2, sy(l.y) + 13, w, 26, 8); ctx.fill();
    ctx.fillStyle = '#4a3517';
    ctx.fillText(l.name, sx(l.x), sy(l.y) + 32);
  }
  if (state.waypoint) {
    ctx.fillStyle = '#2e8b8b';
    ctx.beginPath(); ctx.arc(sx(state.waypoint.x), sy(state.waypoint.y), 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2e8b8b';
  ctx.beginPath(); ctx.arc(sx(state.cart.x), sy(state.cart.y), 7, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(sx(state.player.x), sy(state.player.y));
  ctx.rotate(state.driving ? state.cart.angle : (state.player.facing > 0 ? 0 : Math.PI));
  ctx.fillStyle = '#e86a4a';
  ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(-12, -11); ctx.lineTo(-12, 11); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  ctx.restore();
  // Legend column.
  const lx = mx + mw + 28;
  ctx.fillStyle = '#5a4326'; ctx.textAlign = 'left';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Embermere', lx, my + 44);
  ctx.fillText('Vale', lx, my + 80);
  ctx.font = '18px Georgia, serif';
  const q = QUESTS[state.quest];
  ctx.fillStyle = '#7a4a18'; ctx.font = 'bold 19px Georgia, serif';
  wrapText(q ? q.title : 'Round complete', lx, my + 128, 240, 25);
  ctx.fillStyle = '#5a4326'; ctx.font = '17.5px Georgia, serif';
  if (target) wrapText(`${state.phase === 'pickup' ? 'Collect at' : 'Deliver to'} ${target.name}. ${target.blurb}.`, lx, my + 196, 240, 24);
  const legend = [
    ['#e86a4a', 'You, the courier'],
    ['#ffc440', 'Task destination'],
    ['#fff8e6', 'Landmark'],
    ['#2e8b8b', 'Moth-cart / waypoint'],
    ['#e8862e', 'Your route'],
  ];
  legend.forEach(([colour, label], i) => {
    const yy = my + 330 + i * 40;
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(lx + 11, yy - 6, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a18'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#5a4326'; ctx.font = '17.5px Georgia, serif';
    ctx.fillText(label, lx + 34, yy);
  });
  ctx.fillStyle = '#8a7a5a'; ctx.font = 'italic 17px Georgia, serif';
  wrapText('Click the map to set a waypoint. M or click outside to close.', lx, my + 556, 240, 23);
  ctx.textAlign = 'left';
}

function drawTitle() {
  ctx.fillStyle = 'rgba(24,20,14,0.34)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(VIEW_W / 2 - 430, 66, 860, 470, 'rgba(38,32,24,0.88)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffc440'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('★  A  L A N T E R N - L I T  O P E N  W O R L D  ★', VIEW_W / 2, 122);
  ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('Embermere Vale', VIEW_W / 2, 196);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('The Lantern Courier', VIEW_W / 2, 238);
  ctx.fillStyle = '#fff8e6'; ctx.font = '20.5px Georgia, serif';
  const lines = [
    'Six errands cross one whole valley: harbour to pine shrine,',
    'river mill to market, observatory to desert ruins, and at last',
    'the great Beacon on Frostcap Peak. Walk it, or drive the moth-cart.',
    'Gather glowmoths, mind the river bridges, and follow the golden route.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 292 + i * 31));
  // Start button.
  const bx = VIEW_W / 2 - 170, by = 432;
  const hover = mouse.x > bx && mouse.x < bx + 340 && mouse.y > by && mouse.y < by + 62;
  ctx.fillStyle = hover ? '#ffb52e' : '#ffc440';
  roundRectPath(ctx, bx, by, 340, 62, 16); ctx.fill();
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = '#4a3517'; ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('▶  Start the round', VIEW_W / 2, by + 41);
  ctx.fillStyle = '#ffe9b0'; ctx.font = '17.5px Georgia, serif';
  ctx.fillText('WASD / arrows walk · SHIFT run · E talk & deliver · F drive cart · M map · H help · N mute', VIEW_W / 2, 578);
  ctx.textAlign = 'left';
}

function drawWin() {
  ctx.fillStyle = 'rgba(24,20,14,0.45)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(VIEW_W / 2 - 400, 92, 800, 500, 'rgba(38,32,24,0.9)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffc440'; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('★  THE BEACON BURNS  ★', VIEW_W / 2, 162);
  ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('Round Complete!', VIEW_W / 2, 228);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Every lantern in Embermere Vale answers yours.', VIEW_W / 2, 268);
  const mins = Math.floor(state.finishedAt / 60), secs = Math.floor(state.finishedAt % 60);
  const rows = [
    ['Deliveries', '6 of 6'],
    ['Coins earned', String(state.coins)],
    ['Glowmoths', `${state.moths} of 40`],
    ['Time', `${mins}:${String(secs).padStart(2, '0')}`],
    ['Final score', String(state.score + state.moths * 25)],
  ];
  rows.forEach(([label, value], i) => {
    const yy = 330 + i * 44;
    ctx.fillStyle = '#fff8e6'; ctx.font = '22px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(label, VIEW_W / 2 - 24, yy);
    ctx.fillStyle = '#ffc440'; ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(value, VIEW_W / 2 + 24, yy);
  });
  const bx = VIEW_W / 2 - 170, by = 502;
  const hover = mouse.x > bx && mouse.x < bx + 340 && mouse.y > by && mouse.y < by + 58;
  ctx.fillStyle = hover ? '#ffb52e' : '#ffc440';
  roundRectPath(ctx, bx, by, 340, 58, 16); ctx.fill();
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = '#4a3517'; ctx.font = 'bold 25px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('↻  Ride the round again (R)', VIEW_W / 2, by + 39);
  ctx.textAlign = 'left';
}

function drawHelp() {
  ctx.fillStyle = 'rgba(24,20,14,0.62)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(VIEW_W / 2 - 360, 84, 720, 552, 'rgba(255,248,230,0.97)');
  ctx.fillStyle = '#7a4a18'; ctx.font = 'bold 36px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('How to ride the round', VIEW_W / 2, 148);
  const rows = [
    ['WASD / arrows', 'Walk the vale (or drive, in the cart)'],
    ['SHIFT', 'Run — watch the green stamina bar'],
    ['E', 'Talk, collect a parcel, make a delivery'],
    ['F', 'Hop into / out of the moth-cart'],
    ['SPACE', 'Honk the cart horn'],
    ['M', 'Open the full map of Embermere Vale'],
    ['Mouse click', 'Set a blue waypoint flag where you click'],
    ['P / Esc', 'Pause'], ['H', 'This help'], ['N', 'Mute / unmute'], ['R', 'Restart the round'],
  ];
  rows.forEach(([key, what], i) => {
    const yy = 202 + i * 37;
    ctx.fillStyle = '#7a4a18'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(key, VIEW_W / 2 - 26, yy);
    ctx.fillStyle = '#3a3226'; ctx.font = '20px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(what, VIEW_W / 2 + 4, yy);
  });
  ctx.fillStyle = '#8a7a5a'; ctx.font = 'italic 18px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Follow the golden dots and the dashed route. Rivers need bridges!', VIEW_W / 2, 612);
  ctx.textAlign = 'left';
}

function render() {
  drawWorld();
  if (state.mode === 'title') drawTitle();
  else {
    drawHUD();
    if (state.mapOpen) drawFullMap();
    if (state.mode === 'win') drawWin();
    if (state.paused && state.mode === 'play') {
      ctx.fillStyle = 'rgba(24,20,14,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('Paused', VIEW_W / 2, VIEW_H / 2 - 8);
      ctx.font = '21px Georgia, serif'; ctx.fillStyle = '#ffe9b0';
      ctx.fillText('P to resume · R to restart · H for help', VIEW_W / 2, VIEW_H / 2 + 36);
      ctx.textAlign = 'left';
    }
    if (state.help) drawHelp();
  }
}

// ---- staged screenshots: real gameplay states, frozen for the camera ----
function stageShot(name) {
  state.mode = 'play';
  state.t = 14.25;
  if (name === 'cover') {
    state.quest = 0; state.phase = 'deliver';
    state.coins = 45; state.moths = 3; state.score = 120; state.dayT = 0.18;
    state.player.x = 648; state.player.y = 2418; state.player.facing = 1; state.player.walk = 2.2; state.player.moving = true;
    state.cart.x = 578; state.cart.y = 2496; state.cart.angle = 0.35;
    state.cam.x = 782; state.cam.y = 2312;
    state.toast = 'Parcel collected — north-west to Pinewatch Shrine'; state.toastT = 9;
  } else if (name === 'route') {
    state.quest = 3; state.phase = 'deliver';
    state.coins = 140; state.moths = 11; state.score = 640; state.dayT = 0.22;
    state.driving = true;
    state.cart.x = 2288; state.cart.y = 1320; state.cart.angle = -0.06; state.cart.speed = 360; state.cart.wheel = 4;
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.cam.x = 2345; state.cam.y = 1292;
    state.waypoint = { x: 3050, y: 1150 };
    for (let i = 0; i < 26; i++) {
      state.particles.push({
        x: state.cart.x - 60 - i * 13, y: state.cart.y + 16 + Math.sin(i * 1.3) * 20,
        vx: 0, vy: 0, life: 1, maxLife: 1, colour: 'rgba(222,200,155,0.7)', size: 7 + (i % 5) * 2.4, gravity: 0,
      });
    }
    state.toast = 'Crossing the marigold road — Observatory ahead'; state.toastT = 9;
  } else if (name === 'landmark') {
    state.quest = 0; state.phase = 'deliver';
    state.coins = 45; state.moths = 6; state.score = 210; state.dayT = 0.3;
    state.player.x = 742; state.player.y = 858; state.player.facing = 1; state.player.walk = 1.1; state.player.moving = true;
    state.cart.x = 905; state.cart.y = 930; state.cart.angle = 0.5;
    state.cam.x = 790; state.cam.y = 800;
    const wren = state.npcs.find((n) => n.name === 'Sister Wren');
    if (wren) { wren.homeX = 828; wren.homeY = 848; wren.x = 828; wren.y = 848; }
    say('Sister Wren', 'Pine-seed cakes! The shrine mice thank you. Take this lantern oil for the mill.', '#5da85d');
  } else if (name === 'map') {
    state.quest = 3; state.phase = 'deliver';
    state.coins = 140; state.moths = 11; state.score = 640; state.dayT = 0.36;
    state.player.x = 2272; state.player.y = 1418; state.player.facing = 1;
    state.cart.x = 2208; state.cart.y = 1486; state.cart.angle = -0.4;
    state.cam.x = 2272; state.cam.y = 1418;
    state.mapOpen = true;
  }
}

// ---- input ----
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) e.preventDefault();
  audio.ensure();
  if (e.repeat) { keys.add(key); return; }
  keys.add(key);
  if (state.mode === 'title' && (key === 'enter' || key === ' ')) { startGame(); return; }
  if (state.mode === 'win' && key === 'r') { restart(); return; }
  if (key === 'm' || key === 'tab') { state.mapOpen = !state.mapOpen; if (state.mapOpen) state.dialogue = null; return; }
  if (key === 'h') { state.help = !state.help; return; }
  if (key === 'n') { toast(audio.toggleMute() ? 'Sound off' : 'Sound on'); return; }
  if (key === 'p' || key === 'escape') {
    if (state.mapOpen) state.mapOpen = false;
    else if (state.help) state.help = false;
    else state.paused = !state.paused;
    return;
  }
  if (state.paused || state.mapOpen || state.help || state.mode !== 'play') return;
  if (key === 'e') interact();
  else if (key === 'f') toggleCart();
  else if (key === 'r') restart();
  else if (key === ' ' && state.driving) { audio.horn(); burst(state.cart.x + 60, state.cart.y - 40, ['#fff3b0'], 6, 90, 0.5, 5); }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: ((e.clientX - rect.left) / rect.width) * VIEW_W, y: ((e.clientY - rect.top) / rect.height) * VIEW_H };
}
canvas.addEventListener('mousemove', (e) => { mouse = { ...canvasPoint(e), clicked: mouse.clicked }; });
canvas.addEventListener('click', (e) => {
  audio.ensure();
  const pt = canvasPoint(e);
  mouse = { ...pt, clicked: true };
  if (state.mode === 'title') {
    if (pt.x > VIEW_W / 2 - 170 && pt.x < VIEW_W / 2 + 170 && pt.y > 432 && pt.y < 494) startGame();
    return;
  }
  if (state.mode === 'win') {
    if (pt.x > VIEW_W / 2 - 170 && pt.x < VIEW_W / 2 + 170 && pt.y > 502 && pt.y < 560) restart();
    return;
  }
  if (state.help) { state.help = false; return; }
  if (state.mapOpen) {
    const mx = 90, my = 52, mw = 880, mh = 616;
    if (pt.x >= mx && pt.x <= mx + mw && pt.y >= my && pt.y <= my + mh) {
      state.waypoint = { x: ((pt.x - mx) / mw) * WORLD.w, y: ((pt.y - my) / mh) * WORLD.h };
      toast('Waypoint set — follow the blue flag');
      state.mapOpen = false;
    } else state.mapOpen = false;
    return;
  }
  if (state.dialogue) { state.dialogue = null; return; }
  if (state.mode === 'play' && !state.paused) {
    const wx = state.cam.x - VIEW_W / 2 + pt.x;
    const wy = state.cam.y - VIEW_H / 2 + pt.y;
    state.waypoint = { x: Math.max(40, Math.min(WORLD.w - 40, wx)), y: Math.max(40, Math.min(WORLD.h - 40, wy)) };
    toast('Waypoint set — follow the blue flag');
  }
});

if (SHOT) stageShot(SHOT);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for play-tests and screenshot staging.
window.__game = {
  state, startGame, restart, interact, toggleCart, objective,
  teleport(x, y) { state.player.x = x; state.player.y = y; state.cam.x = x; state.cam.y = y; },
};
