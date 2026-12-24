// Every picture in Embermere Vale is canvas vector art drawn here:
// the painted ground, houses and trees, landmarks, neighbours, the courier
// and her little moth-cart. No image files anywhere.

import { WORLD, ROADS, RIVER, BRIDGES, LAKE, SEA_Y, LANDMARKS, mulberry } from './world.js';

export const GROUND_SCALE = 0.5;

function blob(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function strokePath(ctx, pts, width, colour) {
  ctx.strokeStyle = colour; ctx.lineWidth = width;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

// The whole valley floor, painted once onto an offscreen canvas.
export function paintGround(seed) {
  const rnd = mulberry(seed ^ 0x51ab);
  const c = document.createElement('canvas');
  c.width = WORLD.w * GROUND_SCALE; c.height = WORLD.h * GROUND_SCALE;
  const ctx = c.getContext('2d');
  ctx.scale(GROUND_SCALE, GROUND_SCALE);

  // Meadow base with soft patchwork.
  ctx.fillStyle = '#79b657'; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  const meadowTones = ['#83c05f', '#6fae4e', '#8fc96a', '#74b354'];
  for (let i = 0; i < 260; i++) {
    blob(ctx, rnd() * WORLD.w, rnd() * WORLD.h, 90 + rnd() * 260, 60 + rnd() * 170,
      meadowTones[(rnd() * meadowTones.length) | 0]);
  }
  // Pinewatch Forest floor (north-west).
  for (let i = 0; i < 90; i++) blob(ctx, 780 + (rnd() - 0.5) * 1500, 700 + (rnd() - 0.5) * 1200, 160 + rnd() * 220, 110 + rnd() * 160, i % 2 ? '#4d8a4a' : '#558f4e');
  // Amber Desert (south-east).
  for (let i = 0; i < 110; i++) blob(ctx, 3450 + (rnd() - 0.5) * 1500, 2200 + (rnd() - 0.5) * 1300, 170 + rnd() * 260, 110 + rnd() * 180, i % 2 ? '#e6c47c' : '#dec07a');
  for (let i = 0; i < 46; i++) { // dune ripples
    ctx.strokeStyle = 'rgba(190,150,80,0.5)'; ctx.lineWidth = 5;
    const x = 2900 + rnd() * 1150, y = 1750 + rnd() * 900;
    ctx.beginPath(); ctx.arc(x, y, 40 + rnd() * 70, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
  }
  // Frostcap Peak snowfield (north-east) with a rocky shoulder.
  for (let i = 0; i < 90; i++) blob(ctx, 3580 + (rnd() - 0.5) * 1300, 470 + (rnd() - 0.5) * 950, 180 + rnd() * 240, 120 + rnd() * 170, i % 3 ? '#eef4fb' : '#dfeaf6');
  for (let i = 0; i < 22; i++) blob(ctx, 3300 + (rnd() - 0.5) * 900, 780 + (rnd() - 0.5) * 500, 90 + rnd() * 140, 60 + rnd() * 90, '#ccd8e2');
  // Marigold Fields: striped gold rows.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(1900, 1450, 560, 380, -0.2, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#d98e2b'; ctx.fillRect(1300, 1020, 1200, 860);
  for (let row = 0; row < 16; row++) {
    ctx.fillStyle = row % 2 ? '#eda63a' : '#e0952f';
    ctx.fillRect(1300, 1040 + row * 54, 1200, 30);
  }
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = ['#ffd34d', '#ff9d2e', '#fff3b0'][(rnd() * 3) | 0];
    ctx.beginPath(); ctx.arc(1380 + rnd() * 1050, 1100 + rnd() * 700, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Wheat-and-clover patchwork fields in the south meadow.
  const fieldTones = ['#c9d66b', '#a8c95e', '#e3d27a', '#93bd57'];
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = fieldTones[i % fieldTones.length];
    const x = 250 + rnd() * 1700, y = 1650 + rnd() * 750, w = 200 + rnd() * 260, h = 130 + rnd() * 160;
    ctx.save(); ctx.translate(x, y); ctx.rotate((rnd() - 0.5) * 0.24);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = 'rgba(90,120,50,0.55)'; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  // Harbour sand and the sea.
  ctx.fillStyle = '#f2d492'; ctx.fillRect(0, SEA_Y - 120, WORLD.w, 190);
  for (let i = 0; i < 60; i++) blob(ctx, rnd() * WORLD.w, SEA_Y - 40 + rnd() * 90, 90 + rnd() * 160, 26 + rnd() * 30, '#ecd08a');
  const seaGrad = ctx.createLinearGradient(0, SEA_Y, 0, WORLD.h);
  seaGrad.addColorStop(0, '#3fa7c4'); seaGrad.addColorStop(1, '#1f6f96');
  ctx.fillStyle = seaGrad;
  ctx.beginPath(); ctx.moveTo(0, WORLD.h);
  for (let x = 0; x <= WORLD.w; x += 60) ctx.lineTo(x, SEA_Y + Math.sin(x * 0.004) * 26);
  ctx.lineTo(WORLD.w, WORLD.h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6;
  ctx.beginPath();
  for (let x = 0; x <= WORLD.w; x += 60) { const y = SEA_Y + Math.sin(x * 0.004) * 26; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.stroke();
  // Mirror Lake.
  blob(ctx, LAKE.x, LAKE.y, LAKE.rx + 26, LAKE.ry + 22, '#e8d9a0');
  const lakeGrad = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 60, 60, LAKE.x, LAKE.y, LAKE.rx);
  lakeGrad.addColorStop(0, '#8fd0e8'); lakeGrad.addColorStop(1, '#3f96bd');
  ctx.fillStyle = lakeGrad;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2); ctx.fill();
  // The Sable River, banks then water then sparkle.
  strokePath(ctx, RIVER, 190, '#e8d9a0');
  strokePath(ctx, RIVER, 156, '#46a5c9');
  strokePath(ctx, RIVER, 96, '#5fb8d8');
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 7;
  for (let i = 0; i < 70; i++) {
    const t = rnd(); const seg = Math.min(RIVER.length - 2, (t * (RIVER.length - 1)) | 0);
    const f = t * (RIVER.length - 1) - seg;
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * f + (rnd() - 0.5) * 80;
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * f;
    ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x + 22, y); ctx.stroke();
  }
  // Roads: pale dirt with a darker worn centre, then plaza discs at landmarks.
  for (const road of ROADS) strokePath(ctx, road, 74, '#d9bd8a');
  for (const road of ROADS) strokePath(ctx, road, 52, '#e6cf9f');
  for (const road of ROADS) {
    ctx.setLineDash([26, 30]); strokePath(ctx, road, 6, 'rgba(160,125,75,0.6)'); ctx.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    blob(ctx, l.x, l.y + 30, 185, 128, '#e9d5a4');
    blob(ctx, l.x, l.y + 30, 150, 102, '#f0deb2');
    ctx.strokeStyle = 'rgba(170,135,80,0.7)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(l.x, l.y + 30, 150, 102, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Bridges over the river.
  for (const b of BRIDGES) drawBridge(ctx, b.x, b.y);
  // Scattered ground speckle so no field reads flat.
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * WORLD.w, y = rnd() * (SEA_Y - 60);
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(60,110,45,0.35)' : 'rgba(255,255,220,0.28)';
    ctx.fillRect(x, y, 5, 5);
  }
  return c;
}

export function drawBridge(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#8a6a3b'; ctx.fillRect(-125, -44, 250, 88);
  ctx.fillStyle = '#a37c46';
  for (let i = -5; i <= 5; i++) ctx.fillRect(i * 24 - 9, -44, 18, 88);
  ctx.fillStyle = '#6e532c';
  ctx.fillRect(-125, -52, 250, 12); ctx.fillRect(-125, 40, 250, 12);
  for (let i = -5; i <= 5; i++) { ctx.fillRect(i * 24 - 4, -58, 8, 18); ctx.fillRect(i * 24 - 4, 40, 8, 18); }
  ctx.restore();
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(30,50,25,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

// One piece of seeded decoration (tree, house, rock, lamp...).
export function drawDecor(ctx, d, t, dusk) {
  const { x, y, s } = d;
  if (d.kind === 'pine' || d.kind === 'snowpine') {
    shadow(ctx, x, y + 6, 34 * s, 12 * s);
    ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x - 5 * s, y - 18 * s, 10 * s, 24 * s);
    const greens = d.kind === 'pine' ? ['#2e6b46', '#357a50', '#3f8a5a'] : ['#3c7a68', '#478a76', '#cfe6f2'];
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, top = y - (58 + i * 34) * s;
      ctx.fillStyle = greens[i];
      ctx.beginPath(); ctx.moveTo(x - w, top + 52 * s); ctx.lineTo(x, top); ctx.lineTo(x + w, top + 52 * s); ctx.closePath(); ctx.fill();
    }
  } else if (d.kind === 'oak') {
    shadow(ctx, x, y + 8, 44 * s, 14 * s);
    ctx.fillStyle = '#7a5533'; ctx.fillRect(x - 7 * s, y - 34 * s, 14 * s, 42 * s);
    const tones = ['#4d9440', '#5da84c', '#6fbc58'];
    [[0, -70, 43], [-31, -50, 31], [31, -50, 31], [0, -43, 35]].forEach(([ox, oy, r], i) => {
      ctx.fillStyle = tones[i % 3];
      ctx.beginPath(); ctx.arc(x + ox * s, y + oy * s, r * s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,240,170,0.5)';
    ctx.beginPath(); ctx.arc(x - 14 * s, y - 82 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
  } else if (d.kind === 'palm') {
    shadow(ctx, x, y + 6, 30 * s, 10 * s);
    ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12 * s, y - 46 * s, x + 26 * s, y - 74 * s); ctx.stroke();
    ctx.strokeStyle = '#3f9e57'; ctx.lineWidth = 7 * s;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.95 + i * 0.36;
      ctx.beginPath(); ctx.moveTo(x + 26 * s, y - 74 * s);
      ctx.quadraticCurveTo(x + 26 * s + Math.cos(a) * 44 * s, y - 74 * s + Math.sin(a) * 34 * s - 14 * s,
        x + 26 * s + Math.cos(a) * 66 * s, y - 74 * s + Math.sin(a) * 44 * s + 16 * s);
      ctx.stroke();
    }
  } else if (d.kind === 'cactus') {
    shadow(ctx, x, y + 6, 26 * s, 10 * s);
    ctx.fillStyle = '#4d9e6b';
    const r = 13 * s;
    ctx.beginPath(); ctx.roundRect(x - r, y - 78 * s, r * 2, 84 * s, r); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x - 34 * s, y - 56 * s, 12 * s, 34 * s, 6 * s); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + 22 * s, y - 66 * s, 12 * s, 40 * s, 6 * s); ctx.fill();
    ctx.fillStyle = '#ff8fb0';
    ctx.beginPath(); ctx.arc(x, y - 82 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  } else if (d.kind === 'rock') {
    shadow(ctx, x, y + 4, 30 * s, 10 * s);
    ctx.fillStyle = '#9aa5ad';
    ctx.beginPath();
    ctx.moveTo(x - 30 * s, y + 4 * s); ctx.lineTo(x - 14 * s, y - 26 * s); ctx.lineTo(x + 10 * s, y - 34 * s);
    ctx.lineTo(x + 30 * s, y - 8 * s); ctx.lineTo(x + 24 * s, y + 6 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b7c1c9';
    ctx.beginPath(); ctx.moveTo(x - 14 * s, y - 26 * s); ctx.lineTo(x + 10 * s, y - 34 * s); ctx.lineTo(x + 4 * s, y - 6 * s); ctx.closePath(); ctx.fill();
  } else if (d.kind === 'flowers') {
    const cols = ['#ff8fb0', '#ffd34d', '#ffffff', '#c39bff'];
    for (let i = 0; i < 9; i++) {
      const fx = x + Math.cos(i * 2.4 + d.v * 6) * 26 * s, fy = y + Math.sin(i * 2.4 + d.v * 6) * 14 * s;
      ctx.fillStyle = cols[(i + ((d.v * 10) | 0)) % 4];
      ctx.beginPath(); ctx.arc(fx, fy, 5 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8862e';
      ctx.beginPath(); ctx.arc(fx, fy, 2 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (d.kind === 'house') {
    const w = 104 * s, h = 76 * s;
    shadow(ctx, x, y + 10, w * 0.62, 16 * s);
    ctx.fillStyle = ['#fdf3dd', '#fbe8c8', '#f3e2ee', '#e2f0e6'][((d.v * 4) | 0) % 4];
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.strokeStyle = 'rgba(120,85,45,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = d.roof || '#b5523c';
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 14 * s, y - h); ctx.lineTo(x, y - h - 52 * s); ctx.lineTo(x + w / 2 + 14 * s, y - h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.moveTo(x, y - h - 52 * s); ctx.lineTo(x + w / 2 + 14 * s, y - h); ctx.lineTo(x, y - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a2c'; ctx.fillRect(x - 13 * s, y - 44 * s, 26 * s, 44 * s);
    ctx.fillStyle = dusk > 0.35 ? '#ffd97a' : '#bfe3f2';
    ctx.fillRect(x - w / 2 + 14 * s, y - h + 18 * s, 22 * s, 22 * s);
    ctx.fillRect(x + w / 2 - 36 * s, y - h + 18 * s, 22 * s, 22 * s);
    ctx.strokeStyle = '#7a4a2c'; ctx.lineWidth = 3;
    ctx.strokeRect(x - w / 2 + 14 * s, y - h + 18 * s, 22 * s, 22 * s);
    ctx.strokeRect(x + w / 2 - 36 * s, y - h + 18 * s, 22 * s, 22 * s);
  } else if (d.kind === 'lamp') {
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62); ctx.stroke();
    const glow = 0.35 + dusk * 0.65;
    const g = ctx.createRadialGradient(x, y - 70, 2, x, y - 70, 44);
    g.addColorStop(0, `rgba(255,214,110,${0.75 * glow})`); g.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 70, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffca55';
    ctx.beginPath(); ctx.arc(x, y - 70, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 70, 11, 0, Math.PI * 2); ctx.stroke();
  }
}

// The big named places, each drawn to be recognised from across the vale.
export function drawLandmark(ctx, l, t, dusk, beaconLit) {
  const { x, y } = l;
  ctx.save(); ctx.translate(x, y);
  if (l.kind === 'harbour') {
    // Pier, moored boats, lighthouse on the point.
    ctx.fillStyle = '#8a6a3b'; ctx.fillRect(-190, 150, 380, 34);
    ctx.fillStyle = '#a37c46';
    for (let i = -7; i <= 7; i++) ctx.fillRect(i * 26 - 8, 150, 16, 34);
    const boat = (bx, by, hull, sail) => {
      ctx.fillStyle = hull;
      ctx.beginPath(); ctx.moveTo(bx - 52, by); ctx.lineTo(bx + 52, by); ctx.lineTo(bx + 34, by + 26); ctx.lineTo(bx - 34, by + 26); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 74); ctx.stroke();
      ctx.fillStyle = sail;
      ctx.beginPath(); ctx.moveTo(bx + 4, by - 72); ctx.lineTo(bx + 4, by - 8); ctx.lineTo(bx + 44, by - 8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(bx - 4, by - 64); ctx.lineTo(bx - 4, by - 8); ctx.lineTo(bx - 36, by - 8); ctx.closePath(); ctx.fill();
    };
    boat(-150, 216, '#c94f4f', '#ffffff'); boat(30, 238, '#3f7d8c', '#ffe9b0'); boat(170, 210, '#d9a514', '#ffffff');
    // Lighthouse.
    shadow(ctx, 250, 128, 46, 14);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : '#c94f4f';
      const w = 44 - i * 4;
      ctx.fillRect(250 - w / 2, 120 - (i + 1) * 42, w, 42);
    }
    ctx.fillStyle = '#33404f'; ctx.fillRect(250 - 20, -118, 40, 30);
    ctx.fillStyle = '#ffca55'; ctx.beginPath(); ctx.arc(250, -103, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c94f4f';
    ctx.beginPath(); ctx.moveTo(250 - 28, -118); ctx.lineTo(250, -150); ctx.lineTo(250 + 28, -118); ctx.closePath(); ctx.fill();
    if (dusk > 0.25) {
      const a = t * 0.5;
      ctx.fillStyle = `rgba(255,220,130,${0.16 * dusk})`;
      ctx.beginPath(); ctx.moveTo(250, -103);
      ctx.lineTo(250 + Math.cos(a) * 340, -103 + Math.sin(a) * 120 - 30);
      ctx.lineTo(250 + Math.cos(a + 0.24) * 340, -103 + Math.sin(a + 0.24) * 120 + 30);
      ctx.closePath(); ctx.fill();
    }
    // Courier office with a parcel sign.
    drawDecor(ctx, { kind: 'house', x: -210, y: 60, s: 1.25, v: 0.1, roof: '#3f7d8c' }, t, dusk);
    ctx.fillStyle = '#fff8e6'; ctx.fillRect(-252, -58, 84, 34);
    ctx.strokeStyle = '#7a4a2c'; ctx.lineWidth = 3; ctx.strokeRect(-252, -58, 84, 34);
    ctx.fillStyle = '#7a4a2c'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('POST', -210, -35);
  } else if (l.kind === 'market') {
    // Clock tower.
    shadow(ctx, 0, 66, 60, 16);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-38, -190, 76, 256);
    ctx.strokeStyle = 'rgba(120,85,45,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(-38, -190, 76, 256);
    ctx.fillStyle = '#8a5aa0';
    ctx.beginPath(); ctx.moveTo(-52, -190); ctx.lineTo(0, -262); ctx.lineTo(52, -190); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.arc(0, -148, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -148); ctx.lineTo(0, -168); ctx.moveTo(0, -148); ctx.lineTo(15, -140); ctx.stroke();
    ctx.fillStyle = '#7a4a2c'; ctx.fillRect(-16, 8, 32, 58);
    // Market stalls with striped awnings.
    const stall = (sx, sy, c1) => {
      shadow(ctx, sx, sy + 26, 62, 13);
      ctx.fillStyle = '#a37c46'; ctx.fillRect(sx - 52, sy - 6, 104, 32);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#ffffff' : c1;
        ctx.beginPath();
        ctx.moveTo(sx - 62 + i * 21, sy - 8); ctx.lineTo(sx - 52 + i * 21, sy - 46);
        ctx.lineTo(sx - 31 + i * 21, sy - 46); ctx.lineTo(sx - 41 + i * 21, sy - 8);
        ctx.closePath(); ctx.fill();
      }
      const goods = ['#e8862e', '#c94f4f', '#5da85d', '#ffd34d'];
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = goods[i % 4];
        ctx.beginPath(); ctx.arc(sx - 40 + i * 14, sy + 4, 7, 0, Math.PI * 2); ctx.fill();
      }
    };
    stall(-170, 60, '#c94f4f'); stall(175, 55, '#3f7d8c'); stall(-160, -70, '#d9a514'); stall(168, -78, '#8a5aa0');
    // Bunting between poles.
    ctx.strokeStyle = 'rgba(74,58,40,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-230, -120); ctx.quadraticCurveTo(0, -60, 230, -120); ctx.stroke();
    const flagCols = ['#c94f4f', '#ffd34d', '#3f9e57', '#3f7d8c', '#ff8fb0'];
    for (let i = 0; i < 13; i++) {
      const f = i / 12, fx = -230 + f * 460, fy = -120 + Math.sin(f * Math.PI) * 34;
      ctx.fillStyle = flagCols[i % 5];
      ctx.beginPath(); ctx.moveTo(fx - 11, fy); ctx.lineTo(fx + 11, fy); ctx.lineTo(fx, fy + 24); ctx.closePath(); ctx.fill();
    }
  } else if (l.kind === 'mill') {
    shadow(ctx, 0, 80, 90, 18);
    ctx.fillStyle = '#f3e2c2'; ctx.fillRect(-72, -110, 144, 190);
    ctx.strokeStyle = 'rgba(120,85,45,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(-72, -110, 144, 190);
    ctx.fillStyle = '#8a6a3b';
    ctx.beginPath(); ctx.moveTo(-88, -110); ctx.lineTo(0, -176); ctx.lineTo(88, -110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a2c'; ctx.fillRect(-18, 20, 36, 60);
    ctx.fillStyle = dusk > 0.35 ? '#ffd97a' : '#bfe3f2';
    ctx.fillRect(-56, -80, 30, 30); ctx.fillRect(28, -80, 30, 30);
    // The great waterwheel, turning.
    ctx.save(); ctx.translate(118, 6); ctx.rotate(t * 0.55);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 74, Math.sin(a) * 74); ctx.stroke();
      ctx.fillStyle = '#a37c46';
      ctx.save(); ctx.translate(Math.cos(a) * 74, Math.sin(a) * 74); ctx.rotate(a);
      ctx.fillRect(-8, -20, 16, 40); ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = '#4a3a28'; ctx.beginPath(); ctx.arc(118, 6, 12, 0, Math.PI * 2); ctx.fill();
    // Sacks of flour.
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#e8dcc0';
      ctx.beginPath(); ctx.ellipse(-110 + i * 30, 66 - (i % 2) * 16, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,85,45,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    }
  } else if (l.kind === 'shrine') {
    shadow(ctx, 0, 60, 110, 18);
    // Stone torii-like gate with hanging lanterns.
    ctx.fillStyle = '#7d8a94';
    ctx.fillRect(-96, -130, 24, 190); ctx.fillRect(72, -130, 24, 190);
    ctx.fillStyle = '#5f6d78'; ctx.fillRect(-140, -158, 280, 30); ctx.fillRect(-112, -104, 224, 20);
    ctx.fillStyle = '#8fa3b0'; ctx.fillRect(-140, -166, 280, 10);
    for (const lx of [-84, 0, 84]) {
      ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, -128); ctx.lineTo(lx, -104); ctx.stroke();
      const g = ctx.createRadialGradient(lx, -88, 2, lx, -88, 52);
      g.addColorStop(0, 'rgba(255,214,110,0.85)'); g.addColorStop(1, 'rgba(255,214,110,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, -88, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffca55';
      ctx.beginPath(); ctx.ellipse(lx, -88, 14, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b5523c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(lx, -88, 14, 18, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // Mossy altar stone with offerings.
    ctx.fillStyle = '#93a5ad';
    ctx.beginPath(); ctx.moveTo(-52, 58); ctx.lineTo(-40, -6); ctx.lineTo(40, -6); ctx.lineTo(52, 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5da85d';
    ctx.beginPath(); ctx.ellipse(0, -8, 44, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff8fb0';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-30 + i * 15, -16, 6, 0, Math.PI * 2); ctx.fill(); }
    // Stone lanterns flanking the path.
    for (const lx of [-150, 150]) {
      ctx.fillStyle = '#7d8a94'; ctx.fillRect(lx - 8, -34, 16, 74);
      ctx.fillStyle = '#ffca55'; ctx.fillRect(lx - 13, -56, 26, 24);
      ctx.fillStyle = '#5f6d78';
      ctx.beginPath(); ctx.moveTo(lx - 22, -56); ctx.lineTo(lx, -76); ctx.lineTo(lx + 22, -56); ctx.closePath(); ctx.fill();
    }
  } else if (l.kind === 'fields') {
    // Scarecrow and a hay cart among the marigolds.
    shadow(ctx, 0, 58, 60, 13);
    ctx.strokeStyle = '#7a5533'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(0, -70); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-58, -34); ctx.lineTo(58, -44); ctx.stroke();
    ctx.fillStyle = '#d9a514'; ctx.fillRect(-26, -58, 52, 66);
    ctx.fillStyle = '#f2d492'; ctx.beginPath(); ctx.arc(0, -84, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9862e';
    ctx.beginPath(); ctx.ellipse(0, -98, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-18, -122, 36, 26);
    ctx.fillStyle = '#33404f';
    ctx.beginPath(); ctx.arc(-7, -86, 3, 0, Math.PI * 2); ctx.arc(7, -86, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#33404f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -78, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // Beehives.
    for (let i = 0; i < 3; i++) {
      const hx = -170 + i * 52, hy = 66;
      ctx.fillStyle = '#e8b13c';
      ctx.beginPath(); ctx.roundRect(hx - 22, hy - 52, 44, 54, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(150,100,30,0.8)'; ctx.lineWidth = 3;
      for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.moveTo(hx - 22, hy - 38 + r * 15); ctx.lineTo(hx + 22, hy - 38 + r * 15); ctx.stroke(); }
    }
    // Sunflowers.
    for (let i = 0; i < 7; i++) {
      const fx = 120 + i * 34, fy = 40 + Math.sin(i * 1.7) * 22;
      ctx.strokeStyle = '#4d9440'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(fx, fy + 44); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = '#ffd34d';
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 15, fy + Math.sin(a) * 15, 10, 6, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#7a4a2c'; ctx.beginPath(); ctx.arc(fx, fy, 11, 0, Math.PI * 2); ctx.fill();
    }
  } else if (l.kind === 'ruins') {
    shadow(ctx, 0, 84, 190, 20);
    // Broken arches and columns of Aurel.
    const column = (cx, h, broken) => {
      ctx.fillStyle = '#d9c49a'; ctx.fillRect(cx - 17, 80 - h, 34, h);
      ctx.fillStyle = '#c9b183';
      for (let i = 0; i < h / 34; i++) ctx.fillRect(cx - 17, 80 - h + i * 34, 34, 5);
      ctx.fillStyle = '#e6d3ab'; ctx.fillRect(cx - 24, 80 - h - 14, 48, 16);
      if (broken) {
        ctx.fillStyle = '#d9c49a';
        ctx.save(); ctx.translate(cx + 44, 74); ctx.rotate(0.5); ctx.fillRect(-15, -12, 30, 62); ctx.restore();
      }
    };
    column(-190, 190, false); column(-70, 130, true); column(70, 215, false); column(190, 150, true);
    ctx.fillStyle = '#e6d3ab'; ctx.fillRect(-218, -128, 170, 26);
    ctx.save(); ctx.translate(128, -118); ctx.rotate(0.1); ctx.fillRect(-90, -13, 180, 26); ctx.restore();
    // The great gate with a brass door.
    ctx.fillStyle = '#c9b183'; ctx.fillRect(-56, -60, 112, 140);
    ctx.fillStyle = '#8a6a3b';
    ctx.beginPath(); ctx.moveTo(-40, 80); ctx.lineTo(-40, -28); ctx.quadraticCurveTo(0, -66, 40, -28); ctx.lineTo(40, 80); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9a514'; ctx.beginPath(); ctx.arc(0, 8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a2c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, 80); ctx.stroke();
    // Rubble and a half-buried statue head.
    ctx.fillStyle = '#cbb287';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.ellipse(-230 + i * 62, 92 + Math.sin(i * 2.1) * 10, 20, 11, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#d9c49a'; ctx.beginPath(); ctx.arc(268, 40, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b89a68';
    ctx.beginPath(); ctx.arc(256, 32, 6, 0, Math.PI * 2); ctx.arc(280, 32, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(254, 52, 28, 6);
  } else if (l.kind === 'observatory') {
    shadow(ctx, 0, 82, 110, 18);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-84, -70, 168, 152);
    ctx.strokeStyle = 'rgba(120,85,45,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(-84, -70, 168, 152);
    // Brass dome with an open slit and telescope.
    const dome = ctx.createLinearGradient(-90, -190, 90, -70);
    dome.addColorStop(0, '#e8b13c'); dome.addColorStop(1, '#b57f22');
    ctx.fillStyle = dome;
    ctx.beginPath(); ctx.arc(0, -70, 92, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,20,0.7)'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(0, -70, 92, Math.PI + (i + 2.5) * 0.5, Math.PI + (i + 3) * 0.5); ctx.stroke(); }
    ctx.fillStyle = '#33404f';
    ctx.beginPath(); ctx.moveTo(-14, -162); ctx.lineTo(26, -162); ctx.lineTo(44, -70); ctx.lineTo(6, -70); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(16, -128); ctx.rotate(-0.62);
    ctx.fillStyle = '#7a5fc0'; ctx.fillRect(-12, -86, 24, 96);
    ctx.fillStyle = '#d9a514'; ctx.fillRect(-15, -96, 30, 16); ctx.fillRect(-15, -6, 30, 12);
    ctx.restore();
    ctx.fillStyle = '#7a4a2c'; ctx.fillRect(-17, 22, 34, 60);
    ctx.fillStyle = dusk > 0.35 ? '#ffd97a' : '#bfe3f2';
    ctx.beginPath(); ctx.arc(-48, -26, 15, 0, Math.PI * 2); ctx.arc(52, -26, 15, 0, Math.PI * 2); ctx.fill();
    // Star chart board.
    ctx.fillStyle = '#33404f'; ctx.fillRect(-196, -40, 84, 104);
    ctx.strokeStyle = '#d9a514'; ctx.lineWidth = 4; ctx.strokeRect(-196, -40, 84, 104);
    ctx.fillStyle = '#ffffff';
    const stars = [[-176, -18], [-150, -28], [-128, -8], [-166, 14], [-138, 30], [-180, 42], [-122, 48]];
    for (const [sx, sy] of stars) { ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); stars.forEach(([sx, sy], i) => i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy)); ctx.stroke();
  } else if (l.kind === 'beacon') {
    // Stone tower on the peak, great lantern at its crown.
    shadow(ctx, 0, 92, 96, 18);
    ctx.fillStyle = '#aebac4';
    ctx.beginPath(); ctx.moveTo(-58, 92); ctx.lineTo(-38, -150); ctx.lineTo(38, -150); ctx.lineTo(58, 92); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,95,110,0.65)'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-54 + i * 3, 56 - i * 38); ctx.lineTo(54 - i * 3, 56 - i * 38); ctx.stroke(); }
    ctx.fillStyle = '#8fa3b0'; ctx.fillRect(-52, -172, 104, 24);
    ctx.fillStyle = '#33404f'; ctx.fillRect(-34, -238, 68, 66);
    const flame = beaconLit ? 1 : 0.35 + Math.sin(t * 3) * 0.08;
    const g = ctx.createRadialGradient(0, -205, 4, 0, -205, beaconLit ? 190 : 70);
    g.addColorStop(0, `rgba(255,220,130,${0.9 * flame})`); g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -205, beaconLit ? 190 : 70, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffca55'; ctx.beginPath(); ctx.arc(0, -205, 24 * flame + 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(0, -205, 12 * flame + 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c94f4f';
    ctx.beginPath(); ctx.moveTo(-46, -238); ctx.lineTo(0, -292); ctx.lineTo(46, -238); ctx.closePath(); ctx.fill();
    // Prayer flags strung from the tower.
    const flagCols = ['#c94f4f', '#ffd34d', '#3f9e57', '#3f7d8c', '#ffffff'];
    for (const side of [-1, 1]) {
      ctx.strokeStyle = 'rgba(74,58,40,0.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(side * 30, -160); ctx.quadraticCurveTo(side * 150, -90, side * 230, -6); ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const f = i / 6, fx = side * (38 + f * 186), fy = -156 + f * 140 + Math.sin(f * Math.PI) * 16;
        ctx.fillStyle = flagCols[i % 5];
        ctx.fillRect(fx - 10, fy, 20, 15);
      }
    }
    ctx.fillStyle = '#4a3a28'; ctx.fillRect(-15, 34, 30, 58);
  }
  ctx.restore();
}

// A little person with a walk cycle; courier gets a satchel and scarf.
export function drawPerson(ctx, x, y, opts) {
  const { coat, skin = '#f2c49b', hair = '#5a3a22', walk = 0, facing = 1, scale = 1, satchel = false, hat = null } = opts;
  ctx.save(); ctx.translate(x, y); ctx.scale(facing * scale, scale);
  shadow(ctx, 0, 4, 22, 8);
  const swing = Math.sin(walk) * 13;
  ctx.strokeStyle = '#4a3a55'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-swing, -2); ctx.stroke();
  ctx.fillStyle = '#33404f';
  ctx.beginPath(); ctx.ellipse(swing + 3, -1, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-swing + 3, -1, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Coat body.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-15, -26); ctx.quadraticCurveTo(-17, -58, -9, -66);
  ctx.lineTo(11, -66); ctx.quadraticCurveTo(17, -56, 15, -26);
  ctx.quadraticCurveTo(0, -19, -15, -26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-3, -64, 7, 34);
  // Arms swing opposite the legs.
  ctx.strokeStyle = coat; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(8, -58); ctx.lineTo(10 - swing * 0.8, -32); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, -58); ctx.lineTo(-10 + swing * 0.8, -32); ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(10 - swing * 0.8, -30, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-10 + swing * 0.8, -30, 5, 0, Math.PI * 2); ctx.fill();
  if (satchel) {
    ctx.strokeStyle = '#7a4a2c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-10, -62); ctx.lineTo(13, -34); ctx.stroke();
    ctx.fillStyle = '#a37c46'; ctx.fillRect(4, -40, 24, 22);
    ctx.fillStyle = '#c9862e'; ctx.fillRect(4, -40, 24, 9);
    ctx.fillStyle = '#fff8e6'; ctx.fillRect(9, -48, 15, 11);
    ctx.strokeStyle = '#b5523c'; ctx.lineWidth = 2; ctx.strokeRect(9, -48, 15, 11);
  }
  // Head, hair, face.
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(1, -80, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(-1, -86, 15, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-16, -88, 7, 22);
  ctx.fillStyle = '#33404f';
  ctx.beginPath(); ctx.arc(8, -80, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b5523c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(7, -73, 5, 0.1 * Math.PI, 0.7 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,150,0.55)';
  ctx.beginPath(); ctx.arc(12, -75, 4, 0, Math.PI * 2); ctx.fill();
  if (hat) {
    ctx.fillStyle = hat;
    ctx.beginPath(); ctx.ellipse(0, -92, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -92, 14, Math.PI, 0); ctx.fill();
  }
  ctx.restore();
}

// The moth-cart: a cheerful little buggy with a lantern and parcel crate.
export function drawCart(ctx, x, y, angle, wheelSpin, occupied, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  shadow(ctx, 0, 16, 62, 20);
  // Wheels.
  for (const [wx, wy] of [[-38, -30], [38, -30], [-38, 30], [38, 30]]) {
    ctx.fillStyle = '#33404f';
    ctx.beginPath(); ctx.arc(wx, wy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const a = wheelSpin + i * (Math.PI * 2 / 3);
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(a) * 12, wy + Math.sin(a) * 12); ctx.stroke();
    }
    ctx.fillStyle = '#d9a514'; ctx.beginPath(); ctx.arc(wx, wy, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Body.
  const bodyGrad = ctx.createLinearGradient(-58, 0, 58, 0);
  bodyGrad.addColorStop(0, '#2e8b8b'); bodyGrad.addColorStop(1, '#3fb3a5');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath(); ctx.roundRect(-58, -34, 116, 68, 20); ctx.fill();
  ctx.strokeStyle = '#1f6f6f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#f2d492';
  ctx.beginPath(); ctx.roundRect(-58, -34, 30, 68, 14); ctx.fill(); // parcel crate at the back
  ctx.strokeStyle = '#a37c46'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-58, -12); ctx.lineTo(-28, -12); ctx.moveTo(-58, 12); ctx.lineTo(-28, 12); ctx.stroke();
  ctx.fillStyle = '#fff8e6'; ctx.fillRect(-52, -24, 18, 14);
  ctx.strokeStyle = '#b5523c'; ctx.strokeRect(-52, -24, 18, 14);
  // Seat and driver.
  ctx.fillStyle = '#7a4a2c';
  ctx.beginPath(); ctx.roundRect(-20, -26, 34, 52, 10); ctx.fill();
  if (occupied) {
    ctx.fillStyle = '#e86a4a'; ctx.beginPath(); ctx.arc(-2, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(2, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(-3, 0, 12, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Bonnet, headlamps, windshield.
  ctx.fillStyle = '#2e8b8b';
  ctx.beginPath(); ctx.roundRect(20, -28, 38, 56, 16); ctx.fill();
  ctx.fillStyle = 'rgba(190,230,245,0.85)';
  ctx.beginPath(); ctx.roundRect(12, -24, 12, 48, 6); ctx.fill();
  for (const hy of [-20, 20]) {
    const g = ctx.createRadialGradient(58, hy, 2, 58, hy, 30);
    g.addColorStop(0, 'rgba(255,230,150,0.9)'); g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(58, hy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(56, hy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1f6f6f'; ctx.lineWidth = 3; ctx.stroke();
  }
  // Lantern on a pole, swaying.
  const sway = Math.sin(t * 2.4) * 4;
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(-38 + sway, -58); ctx.stroke();
  const lg = ctx.createRadialGradient(-38 + sway, -52, 2, -38 + sway, -52, 34);
  lg.addColorStop(0, 'rgba(255,214,110,0.9)'); lg.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(-38 + sway, -52, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffca55'; ctx.beginPath(); ctx.arc(-38 + sway, -52, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A glowmoth collectible, wings fluttering.
export function drawMoth(ctx, x, y, t, phase) {
  const bob = Math.sin(t * 2.6 + phase) * 7;
  const flap = Math.abs(Math.sin(t * 14 + phase)) * 0.8 + 0.25;
  ctx.save(); ctx.translate(x, y + bob);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  g.addColorStop(0, 'rgba(255,240,170,0.95)'); g.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a0';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 11 * flap, -4, 13 * flap, 8, side * -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.ellipse(side * 9 * flap, 6, 10 * flap, 6, side * 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#b57f22';
  ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawBird(ctx, x, y, t, phase) {
  const flap = Math.sin(t * 9 + phase) * 7;
  ctx.strokeStyle = 'rgba(51,64,79,0.85)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - flap); ctx.quadraticCurveTo(x - 6, y + 3, x, y);
  ctx.quadraticCurveTo(x + 6, y + 3, x + 15, y - flap);
  ctx.stroke();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
