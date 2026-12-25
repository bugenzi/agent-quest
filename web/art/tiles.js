import { GROUND, TILE, WALL_H } from '../world/layout.js';
import { clouds, hash, random, speck, stoneAt } from './brush.js';
import { pixToCanvas } from './canvas.js';
import { GROUND_COLORS as BASE, RAMP, WALLS } from './palette.js';
import { Pix, mix } from './pix.js';
import { wallSprite } from './walls.js';

const SIZE = 256;
const NAMES = Object.fromEntries(Object.entries(GROUND).map(([name, id]) => [id, name]));

// All textures repeat after 256 px, so eight tiles of variety, and wrap around at the border.
const wrap = v => ((v % SIZE) + SIZE) % SIZE;

function texture(color) {
  const p = new Pix(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) p.set(x, y, color(x, y));
  return p;
}

const steps = (tones, v) => tones[Math.max(0, Math.min(tones.length - 1, Math.floor(v * tones.length)))];

// Two layers of soft clouds plus grain, cut into a few flat tones like a painted floor.
function soil(base, { light = 0.16, dark = 0.2, seed, grain = 0.12, cell = 32 }) {
  const tones = [mix(base, '#1c1218', dark), mix(base, '#1c1218', dark / 2), base, base, mix(base, '#ffeec0', light / 2), mix(base, '#ffeec0', light)];
  return (x, y) => steps(tones, clouds(x, y, cell, seed, SIZE / cell) * 0.6 + clouds(x, y, 8, seed + 1, SIZE / 8) * 0.3 + (speck(x >> 1, y >> 1, seed) - 0.5) * grain + 0.08);
}

function meadow() {
  const p = texture(soil(BASE.grass, { light: 0.12, dark: 0.12, seed: 11, grain: 0.2 })), rand = random(5);
  const spot = () => Math.floor(rand() * SIZE);
  for (let n = 0; n < 520; n++) {
    const x = spot(), y = spot(), tone = n % 4 ? '#79a642' : '#3d6426';
    p.set(x, wrap(y + 1), tone).set(x, y, tone).set(wrap(x + 1), wrap(y - 1), tone);
    if (n % 3 === 0) p.set(wrap(x - 2), y, tone).set(wrap(x - 2), wrap(y + 1), tone);
  }
  for (let n = 0; n < 26; n++) {
    const x = spot(), y = spot(), tone = ['#f4f1e6', '#ffd84c', '#e88aa8'][n % 3];
    p.set(x, y, tone).set(wrap(x + 1), y, tone).set(x, wrap(y + 1), mix(tone, '#3d6426', 0.35)).set(wrap(x + 1), wrap(y + 1), tone);
  }
  return p;
}

function earth(base, seed, pebbles) {
  const p = texture(soil(base, { seed })), rand = random(seed);
  for (let n = 0; n < pebbles; n++) {
    const x = Math.floor(rand() * SIZE), y = Math.floor(rand() * SIZE), w = 2 + Math.floor(rand() * 3);
    for (let i = 0; i < w; i++) p.set(wrap(x + i), y, mix(base, '#fff2d0', 0.34)).set(wrap(x + i), wrap(y + 1), mix(base, '#fff2d0', 0.12)).set(wrap(x + i), wrap(y + 2), mix(base, '#1c1218', 0.38));
  }
  return p;
}

// Trodden earth of the war camp: dirt with straw on it.
function campFloor() {
  const p = earth(BASE.camp, 41, 26), rand = random(43);
  for (let n = 0; n < 210; n++) {
    const x = Math.floor(rand() * SIZE), y = Math.floor(rand() * SIZE), len = 3 + Math.floor(rand() * 5), slope = Math.floor(rand() * 3) - 1;
    for (let i = 0; i < len; i++) p.set(wrap(x + i), wrap(y + Math.round(i * slope / 2)), n % 3 ? '#c8a35e' : '#7c5a38');
  }
  return p;
}

// Natural rock floor. `size` must divide the texture, so that it repeats without a seam.
function rockFloor(base, seed, { size = 32, crack = 0.42, spread = 0.16, extra = null } = {}) {
  const dark = mix(base, '#140e1c', crack), shadeTone = mix(base, '#140e1c', 0.16), lit = mix(base, '#ffffff', 0.15);
  const cloud = soil(base, { seed: seed + 3, light: spread, dark: spread, grain: 0.1 });
  return texture((x, y) => {
    const s = stoneAt(x, y, size, seed, { loop: SIZE / size });
    const more = extra?.(x, y, s);
    if (more) return more;
    if (s.edge < 1.1) return dark;
    if (s.edge < 2.6) return s.dx + s.dy > 0 ? shadeTone : lit;
    return mix(cloud(x, y), s.id > 0.5 ? '#ffffff' : '#140e1c', Math.abs(s.id - 0.5) * 0.18);
  });
}

// Cut stone slabs in rows. Every second row is moved by half a slab.
function slabs(base, seed, { w = 32, h = 32, bevel = 0.2, moss = null } = {}) {
  const joint = mix(base, '#140e1c', 0.46), lit = mix(base, '#ffffff', bevel), low = mix(base, '#140e1c', bevel * 0.9);
  const cloud = soil(base, { seed, light: 0.1, dark: 0.13, grain: 0.14 });
  return texture((x, y) => {
    const row = Math.floor(y / h), shift = row % 2 ? w / 2 : 0;
    const col = Math.floor(wrap(x + shift) / w), lx = wrap(x + shift) % w, ly = y % h;
    if (moss && clouds(x, y, 32, seed + 9, SIZE / 32) + (lx < 3 || ly < 3 ? 0.17 : 0) > 0.72) return speck(x >> 1, y >> 1, seed) > 0.5 ? moss : mix(moss, '#140e1c', 0.2);
    if (lx === 0 || ly === 0) return joint;
    if (lx === 1 || ly === 1) return lit;
    if (lx === w - 1 || ly === h - 1) return low;
    const chip = speck(col, row, seed);
    if (chip > 0.8 && Math.abs(lx - ly * 0.7 - 6) < 0.8 && ly < h * 0.7) return joint;
    return mix(cloud(x, y), chip > 0.5 ? '#ffffff' : '#140e1c', Math.abs(chip - 0.5) * 0.16);
  });
}

function boards(base, seed) {
  const joint = mix(base, '#140e1c', 0.5);
  return texture((x, y) => {
    const row = Math.floor(y / 16), ly = y % 16, start = Math.floor(speck(row, 1, seed) * 8) * 16;
    const at = wrap(x + start), col = Math.floor(at / 64), lx = at % 64;
    if (ly === 15 || lx === 0) return joint;
    const tone = mix(base, speck(col, row, seed) > 0.5 ? '#ffd9a0' : '#140e1c', speck(row, col, seed + 1) * 0.16);
    if ((lx === 3 || lx === 61) && (ly === 4 || ly === 10)) return joint;
    if (ly === 0) return mix(tone, '#ffe6bc', 0.24);
    return clouds(x, ly * 5 + row * 90, 16, seed + 2, 0) > 0.7 && x > 6 && x < SIZE - 6 ? mix(tone, '#140e1c', 0.14) : tone;
  });
}

function dunes() {
  const base = BASE.sand, cloud = soil(base, { seed: 61, light: 0.16, dark: 0.1, grain: 0.1 });
  return texture((x, y) => {
    const wave = Math.sin(y * Math.PI / 16 + Math.sin(x * Math.PI * 2 / 128) * 1.6 + Math.sin(x * Math.PI * 2 / 64) * 0.5);
    return wave > 0.93 ? mix(base, '#fff4d0', 0.36) : wave < -0.95 ? mix(base, '#7c4c1a', 0.2) : cloud(x, y);
  });
}

function ripples() {
  const base = BASE.water;
  return texture((x, y) => {
    const s = stoneAt(x, y, 32, 31, { loop: 8, flat: 1 }), near = s.edge + (speck(x >> 1, y >> 1, 3) - 0.5);
    return near < 1.4 ? '#8fd0e2' : near < 3 ? '#5aa4c4' : clouds(x, y, 32, 8, 8) > 0.55 ? base : mix(base, '#102440', 0.14);
  });
}

const lava = (x, y, s) => (s.edge < 1.6 && clouds(x, y, 32, 17, 8) > 0.38 ? (s.edge < 0.8 ? RAMP.ember[1] : RAMP.ember[2])
  : s.edge < 3 && clouds(x, y, 32, 17, 8) > 0.38 ? RAMP.ember[4] : null);
const veins = (x, y, s) => (s.edge < 1.2 && clouds(x, y, 32, 23, 8) > 0.56 ? RAMP.arcane[1] : null);
const cracks = (x, y, s) => (s.edge < 1 ? '#e6f8ff' : s.edge < 2 ? '#7fb8d8' : (x + y * 2) % 64 < 2 && clouds(x, y, 16, 4, 16) > 0.55 ? '#e6f8ff' : null);

const PAINTERS = {
  grass: meadow,
  dirt: () => earth(BASE.dirt, 21, 60),
  path: () => earth(BASE.path, 23, 90),
  water: ripples,
  camp: campFloor,
  cave: () => rockFloor(BASE.cave, 51),
  crystal: () => rockFloor(BASE.crystal, 52, { extra: veins }),
  ice: () => rockFloor(BASE.ice, 53, { size: 64, extra: cracks }),
  ember: () => rockFloor(BASE.ember, 54, { extra: lava }),
  moss: () => slabs(BASE.moss, 55, { moss: '#5f7f35' }),
  crypt: () => slabs(BASE.crypt, 56, { bevel: 0.14 }),
  sand: dunes,
  planks: () => boards(BASE.planks, 58),
  flagstone: () => slabs(BASE.flagstone, 59, { w: 64, bevel: 0.24 }),
};

const textures = new Map();
const canvases = new Map();

export function groundTexture(name) {
  if (!textures.has(name)) textures.set(name, PAINTERS[name]());
  return textures.get(name);
}

function textureCanvas(name) {
  if (!canvases.has(name)) canvases.set(name, pixToCanvas(groundTexture(name)));
  return canvases.get(name);
}

export function wallTones(color) {
  if (WALLS[color]) return WALLS[color];
  if (!/^#[0-9a-f]{6}/i.test(color || '')) return WALLS.slate;
  const face = color.slice(0, 7);
  return { build: 'brick', cap: mix(face, '#ffffff', 0.32), face, low: mix(face, '#140e1c', 0.2), trim: mix(face, '#140e1c', 0.6) };
}

// Grass grows over the edge of trodden ground, so no road ends in a straight line.
const FRINGED = new Set(['path', 'camp', 'dirt', 'water', 'sand']);

// Bare ground also runs into the next kind of bare ground. The one named first is worn away by the others.
const WORN = { camp: ['dirt', 'path'], dirt: ['path'], sand: ['dirt', 'path'] };

function drawFringe(ctx, x, y, dx, dy, over = 'grass') {
  const seed = hash(`fringe:${dx}:${dy}`) % 9999;
  const blade = (i, depth, color) => {
    ctx.fillStyle = color;
    if (dy < 0) ctx.fillRect(x * TILE + i, y * TILE, 2, depth);
    else if (dy > 0) ctx.fillRect(x * TILE + i, (y + 1) * TILE - depth, 2, depth);
    else if (dx < 0) ctx.fillRect(x * TILE, y * TILE + i, depth, 2);
    else ctx.fillRect((x + 1) * TILE - depth, y * TILE + i, depth, 2);
  };
  for (let i = 0; i < TILE; i += 2) {
    const along = (dy ? x : y) * TILE + i, across = dy ? y : x;
    const depth = 2 + Math.round(clouds(along, across * 50, 14, seed) * 9 + speck(along, across, seed) * 3);
    if (over === 'grass') blade(i, depth + 2, '#2f4a1f70');
    blade(i, depth, mix(BASE[over], '#1c1218', over === 'grass' ? 0.12 : 0.05));
    blade(i, Math.max(1, depth - 2), BASE[over]);
  }
}

// Paints floors and walls. `area` is in tiles and defaults to the whole map.
export function drawGround(ctx, layout, area = { x: 0, y: 0, w: layout.w, h: layout.h }) {
  const ponds = layout.props.filter(p => p.kind === 'pond');
  const nameAt = (x, y) => {
    if (x < 0 || y < 0 || x >= layout.w || y >= layout.h) return 'grass';
    if (ponds.some(p => x >= p.x && y >= p.y && x < p.x + p.w && y < p.y + p.h)) return 'grass';
    return NAMES[layout.ground[y * layout.w + x]] || 'grass';
  };
  const x1 = area.x + area.w, y1 = area.y + area.h;
  for (let y = area.y; y < y1; y++) for (let x = area.x; x < x1; x++) {
    ctx.drawImage(textureCanvas(nameAt(x, y)), wrap(x * TILE), wrap(y * TILE), TILE, TILE, x * TILE, y * TILE, TILE, TILE);
  }
  for (let y = area.y; y < y1; y++) for (let x = area.x; x < x1; x++) {
    const name = nameAt(x, y);
    if (!FRINGED.has(name)) continue;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const next = nameAt(x + dx, y + dy);
      if (next === 'grass' || WORN[name]?.includes(next)) drawFringe(ctx, x, y, dx, dy, next);
    }
  }
  const near = wall => {
    const tall = wall.side === 'top' ? WALL_H + 1 : wall.side === 'bottom' ? 1 : wall.w;
    const wide = wall.side === 'top' || wall.side === 'bottom' ? wall.w : 1;
    return wall.x - 1 <= x1 && wall.x + wide + 1 >= area.x && wall.y - 1 <= y1 && wall.y + tall + 1 >= area.y;
  };
  // The back of a place first, then its sides, then the front that stands before them.
  const order = { top: 0, left: 1, right: 1, bottom: 2 };
  for (const wall of layout.walls.filter(near).sort((a, b) => order[a.side] - order[b.side])) {
    const { image, ox, oy } = wallSprite(wall, wallTones(wall.color));
    ctx.drawImage(image, wall.x * TILE - ox, wall.y * TILE - oy);
  }
}
