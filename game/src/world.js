// Embermere Vale: the valley itself — districts, roads, river, landmarks,
// neighbours, and the courier's round of six lantern-lit errands.
// Coordinates are world pixels; the vale is 4200 x 3000, about six screens wide.

export const WORLD = { w: 4200, h: 3000 };

export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Named places. kind drives the landmark drawing and the map icon.
export const LANDMARKS = [
  { id: 'harbour', name: 'Lantern Harbour', x: 620, y: 2420, kind: 'harbour', blurb: 'Fishing boats and the courier office' },
  { id: 'market', name: 'Embermere Market', x: 1180, y: 2050, kind: 'market', blurb: 'Stalls, bunting and the old clock tower' },
  { id: 'mill', name: 'Willow Mill', x: 2050, y: 2280, kind: 'mill', blurb: 'The great wheel turns on the Sable River' },
  { id: 'shrine', name: 'Pinewatch Shrine', x: 760, y: 760, kind: 'shrine', blurb: 'A mossy shrine deep in the pine forest' },
  { id: 'fields', name: 'Marigold Fields', x: 1900, y: 1450, kind: 'fields', blurb: 'Rows of gold under a wide sky' },
  { id: 'ruins', name: 'Sunken Ruins of Aurel', x: 3300, y: 2350, kind: 'ruins', blurb: 'Broken arches in the amber desert' },
  { id: 'observatory', name: 'Starfall Observatory', x: 3050, y: 1150, kind: 'observatory', blurb: 'A brass dome above the meadow' },
  { id: 'summit', name: 'Beacon of the Vale', x: 3550, y: 520, kind: 'beacon', blurb: 'The great lantern on Frostcap Peak' },
];

export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// Roads are polylines the ground painter strokes; bridges sit where they cross water.
export const ROADS = [
  [[620, 2420], [900, 2260], [1180, 2050], [1500, 1900], [1900, 1750], [2050, 2280]],
  [[1180, 2050], [1050, 1600], [900, 1150], [760, 760]],
  [[1900, 1750], [1900, 1450], [2350, 1300], [3050, 1150], [3350, 820], [3550, 520]],
  [[2050, 2280], [2600, 2350], [3300, 2350]],
  [[3050, 1150], [3200, 1750], [3300, 2350]],
  [[1900, 1450], [1500, 1050], [760, 760]],
  [[620, 2420], [420, 1900], [760, 760]],
];

// The Sable River runs north-south; three bridges carry the roads over it.
export const RIVER = [[2280, -60], [2180, 500], [2320, 1050], [2200, 1600], [2330, 2150], [2240, 3060]];
export const BRIDGES = [
  { x: 2270, y: 1320, angle: 0 },
  { x: 2265, y: 2320, angle: 0 },
  { x: 2300, y: 620, angle: 0 },
];
export const LAKE = { x: 1500, y: 620, rx: 430, ry: 250 };
export const SEA_Y = 2720; // harbour water along the south shore

export const DISTRICTS = [
  { name: 'South Shore', x: 1500, y: 2640, tint: '#f2d492' },
  { name: 'Pinewatch Forest', x: 780, y: 430, tint: '#2e6b46' },
  { name: 'Marigold Fields', x: 1850, y: 1180, tint: '#e8a33d' },
  { name: 'Amber Desert', x: 3450, y: 2050, tint: '#e0b96e' },
  { name: 'Frostcap Peak', x: 3560, y: 300, tint: '#eef4fb' },
  { name: 'Mirror Lake', x: 1500, y: 600, tint: '#7fc4de' },
];

// Neighbours who wander a little around their post and always have something to say.
export const NPCS = [
  { name: 'Mara the Harbourmaster', x: 700, y: 2340, hue: '#c94f4f', lines: ['Mind the gulls, courier. They steal parcels and pride alike.', 'The tide bell rings at dusk. Be home before it, eh?'] },
  { name: 'Old Tobin', x: 1120, y: 1980, hue: '#4f7ac9', lines: ['Sixty years I have sold plums here. Best plums in the vale.', 'Follow the lantern posts when the fog comes down.'] },
  { name: 'Sister Wren', x: 820, y: 830, hue: '#5da85d', lines: ['The pines whisper the weather a day early.', 'Leave a moth-light at the shrine for luck.'] },
  { name: 'Pippa the Miller', x: 1980, y: 2200, hue: '#c9862e', lines: ['The wheel never stops, so neither do I. Mostly.', 'Flour for the market, letters for you. Fair trade.'] },
  { name: 'Professor Lume', x: 2980, y: 1080, hue: '#7a5fc0', lines: ['A comet over Frostcap tonight. Mark my words.', 'My telescope sees the whole vale. Almost.'] },
  { name: 'Dune-Keeper Sef', x: 3230, y: 2280, hue: '#b08945', lines: ['The ruins hum when the wind is right. Listen.', 'Carry water in the amber lands. And a hat.'] },
  { name: 'Bram the Beekeeper', x: 1830, y: 1520, hue: '#d9a514', lines: ['The bees know every road in the vale by heart.', 'Marigold honey, courier. First jar is free.'] },
  { name: 'Captain Ysolde', x: 480, y: 2520, hue: '#2e8b8b', lines: ['Sailed to the edge of the map once. Came back for soup.', 'Your little cart floats better than my first boat did.'] },
];

// The courier's round: six errands that cross the whole vale, on foot or by cart.
export const QUESTS = [
  { title: 'A Parcel for the Pines', from: 'harbour', to: 'shrine', giver: 'Mara the Harbourmaster',
    ask: 'Take this parcel of pine-seed cakes to Sister Wren at Pinewatch Shrine, far north-west.',
    done: 'Pine-seed cakes! The shrine mice thank you. Take this lantern oil for the mill.',
    reward: 30 },
  { title: 'Oil for the Great Wheel', from: 'shrine', to: 'mill', giver: 'Sister Wren',
    ask: 'Carry the lantern oil south-east to Pippa at Willow Mill, across the Sable River bridge.',
    done: 'Just in time — the wheel was squeaking like a fiddle. Here, flour for the market.',
    reward: 35 },
  { title: 'Flour for the Market', from: 'mill', to: 'market', giver: 'Pippa the Miller',
    ask: 'Deliver this flour west to Old Tobin at Embermere Market, under the clock tower.',
    done: 'Fine flour! Take these star charts to Professor Lume, east past the marigolds.',
    reward: 35 },
  { title: 'Charts for the Observatory', from: 'market', to: 'observatory', giver: 'Old Tobin',
    ask: 'Bring the star charts to Professor Lume at Starfall Observatory, north-east.',
    done: 'Splendid! The comet is confirmed. Carry this brass key to the Sunken Ruins.',
    reward: 45 },
  { title: 'The Brass Key of Aurel', from: 'observatory', to: 'ruins', giver: 'Professor Lume',
    ask: 'Take the brass key south to Dune-Keeper Sef among the Sunken Ruins of Aurel.',
    done: 'The old gate opens once more. Last errand, courier: light the Beacon of the Vale.',
    reward: 55 },
  { title: 'Light the Beacon', from: 'ruins', to: 'summit', giver: 'Dune-Keeper Sef',
    ask: 'Climb Frostcap Peak in the far north-east and light the Beacon of the Vale. The whole valley will see it.',
    done: 'The beacon burns! Every lantern in Embermere Vale answers it. You did that, courier.',
    reward: 100 },
];

export function isWater(x, y) {
  if (y > SEA_Y + Math.sin(x * 0.004) * 26) return true;
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  if (dx * dx + dy * dy < 1) return true;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    const px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
    if (Math.hypot(x - px, y - py) < 78) {
      for (const b of BRIDGES) if (Math.abs(x - b.x) < 120 && Math.abs(y - b.y) < 46) return false;
      return true;
    }
  }
  return false;
}

// Seeded decoration: trees, rocks, flowers, houses, stalls, lantern posts.
// Kept off water and away from landmark centres so plazas stay readable.
export function scatterDecor(seed) {
  const rnd = mulberry(seed);
  const items = [];
  const roadDist = (x, y) => {
    let best = Infinity;
    for (const road of ROADS) {
      for (let i = 0; i < road.length - 1; i++) {
        const [ax, ay] = road[i], [bx, by] = road[i + 1];
        const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
        best = Math.min(best, Math.hypot(x - (ax + (bx - ax) * t), y - (ay + (by - ay) * t)));
      }
    }
    return best;
  };
  const clear = (x, y, r) => !isWater(x, y) && roadDist(x, y) > 86
    && LANDMARKS.every((l) => Math.hypot(x - l.x, y - l.y) > r);
  const grove = (cx, cy, spread, n, kind) => {
    for (let i = 0; i < n; i++) {
      const x = cx + (rnd() - 0.5) * spread * 2, y = cy + (rnd() - 0.5) * spread * 1.5;
      if (clear(x, y, 150)) items.push({ kind, x, y, s: 0.8 + rnd() * 0.55, v: rnd() });
    }
  };
  grove(780, 700, 620, 150, 'pine');       // Pinewatch Forest
  grove(1500, 1050, 520, 46, 'pine');
  grove(1100, 1750, 560, 60, 'oak');       // meadow oaks
  grove(2500, 900, 620, 52, 'oak');
  grove(2650, 1750, 560, 40, 'oak');
  grove(3450, 2150, 560, 34, 'cactus');    // amber desert
  grove(3600, 620, 480, 40, 'snowpine');   // Frostcap slopes
  grove(700, 2150, 420, 26, 'palm');       // harbour shore
  for (let i = 0; i < 90; i++) {
    const x = 120 + rnd() * (WORLD.w - 240), y = 120 + rnd() * (WORLD.h - 420);
    if (clear(x, y, 130)) items.push({ kind: rnd() < 0.5 ? 'rock' : 'flowers', x, y, s: 0.7 + rnd() * 0.8, v: rnd() });
  }
  // Town houses around the market and harbour, in loose streets.
  const street = (cx, cy, n, palette) => {
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + rnd() * 0.4;
      const rad = 210 + rnd() * 260;
      const x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad * 0.72;
      if (!isWater(x, y) && roadDist(x, y) > 95) items.push({ kind: 'house', x, y, s: 0.9 + rnd() * 0.35, v: rnd(), roof: palette[i % palette.length] });
    }
  };
  street(1180, 2050, 15, ['#b5523c', '#c96f3b', '#8a5aa0', '#3f7d8c']);
  street(620, 2420, 11, ['#3f7d8c', '#b5523c', '#d9a514', '#5da85d']);
  street(2050, 2280, 5, ['#8a6a3b', '#b5523c']);
  // Lantern posts along every road, so the route glows at dusk.
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const len = Math.hypot(bx - ax, by - ay), steps = Math.floor(len / 330);
      for (let sIdx = 1; sIdx <= steps; sIdx++) {
        const t = sIdx / (steps + 1);
        items.push({ kind: 'lamp', x: ax + (bx - ax) * t + 34, y: ay + (by - ay) * t - 20, s: 1, v: rnd() });
      }
    }
  }
  items.sort((a, b) => a.y - b.y);
  return items;
}

// Glowmoths: forty collectibles scattered off the beaten path.
export function scatterMoths(seed) {
  const rnd = mulberry(seed ^ 0x9e3779b9);
  const moths = [];
  let guard = 0;
  while (moths.length < 40 && guard++ < 4000) {
    const x = 160 + rnd() * (WORLD.w - 320), y = 160 + rnd() * (WORLD.h - 520);
    if (!isWater(x, y)) moths.push({ x, y, got: false, phase: rnd() * Math.PI * 2 });
  }
  return moths;
}
