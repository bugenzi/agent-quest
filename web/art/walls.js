import { WALL_H, TILE } from '../world/layout.js';
import { clouds, hash, softInk, speck, stoneAt } from './brush.js';
import { pixToCanvas } from './canvas.js';
import { RAMP } from './palette.js';
import { Pix, mix } from './pix.js';

// Walls are painted as whole sprites. They may reach a few pixels past their tiles, so that rock looks grown and not cut.
const PAD = 8;

const faceRamp = t => [mix(t.face, '#ffffff', 0.3), mix(t.face, '#ffffff', 0.13), t.face, t.low, t.trim];
const capRamp = t => [mix(t.cap, '#ffffff', 0.4), mix(t.cap, '#ffffff', 0.12), t.cap, mix(t.cap, t.trim, 0.28), mix(t.cap, t.trim, 0.62)];

const stoneTone = (ramp, s) => {
  const v = s.dx + s.dy * 1.3 + (s.id - 0.5) * 0.7;
  return s.edge < 1.3 ? ramp[4] : v < -0.62 ? ramp[0] : v < -0.12 ? ramp[1] : v < 0.38 ? ramp[2] : ramp[3];
};

function brickTone(ramp, x, y, seed, w = 16, h = 8) {
  const row = Math.floor(y / h), at = x + (row % 2 ? w / 2 : 0), col = Math.floor(at / w), lx = ((at % w) + w) % w, ly = ((y % h) + h) % h;
  if (lx === 0 || ly === 0) return ramp[4];
  const chance = speck(col, row, seed);
  if (ly === 1 || lx === 1) return chance > 0.35 ? ramp[0] : ramp[1];
  if (ly === h - 1) return ramp[3];
  return chance > 0.72 ? ramp[1] : chance < 0.22 ? ramp[3] : ramp[2];
}

const lean = (at, seed, cell = 13) => Math.round(clouds(at, 7, cell, seed) * 9 - 4);

const PAINT = {
  // Grown rock: a plateau above, a cliff of packed boulders below.
  rock(p, { side, len, tones, seed }) {
    const cap = capRamp(tones), face = faceRamp(tones);
    if (side === 'left' || side === 'right') {
      for (let y = 0; y < len; y++) {
        const outer = 5 + lean(y, seed), inner = TILE + 1 + Math.round(lean(y, seed + 5) * 0.6);
        const [from, to] = side === 'left' ? [outer, inner] : [TILE - inner, TILE - outer];
        for (let x = from; x < to; x++) p.set(PAD + x, PAD + y, stoneTone(cap, stoneAt(x, y, 17, seed)));
      }
      return p;
    }
    const high = side === 'top' ? WALL_H * TILE : TILE + 4, rim = side === 'top' ? 24 : 15;
    for (let x = 0; x < len; x++) {
      const crown = side === 'top' ? 3 + lean(x, seed, 17) : 1 + Math.round(lean(x, seed) * 0.4), edge = rim + Math.round(lean(x, seed + 3, 11) * 0.8);
      for (let y = Math.max(-PAD, crown); y < high; y++) {
        const depth = y - edge;
        p.set(PAD + x, PAD + y, depth < 0 ? stoneTone(cap, stoneAt(x, y, 17, seed)) : depth < 2 ? cap[0]
          : depth < 4 ? face[4] : stoneTone(y > high - 14 ? [face[1], face[2], face[3], face[3], face[4]] : face, stoneAt(x, y, 13, seed + 1, { flat: 0.8 })));
      }
    }
    return p;
  },
  // Built walls: courses of cut stone with battlements on top.
  brick(p, { side, len, tones, seed }) {
    const cap = capRamp(tones), face = faceRamp(tones);
    if (side === 'left' || side === 'right') {
      const from = side === 'left' ? 6 : 0;
      for (let y = 0; y < len; y++) for (let x = from; x < from + 26; x++) {
        const rim = x < from + 5 || x > from + 20, tooth = (y + 4) % 20 < 11;
        p.set(PAD + x, PAD + y, rim ? (tooth ? cap[(y + 4) % 20 === 0 ? 0 : 1] : cap[4]) : brickTone([cap[2], cap[2], cap[3], cap[3], cap[4]], x - from, y, seed, 16, 12));
      }
      return p;
    }
    const high = side === 'top' ? WALL_H * TILE : TILE + 2, top = side === 'top' ? 8 : 4;
    for (let x = 0; x < len; x++) for (let y = top - 8; y < high; y++) {
      const tooth = (x + 5) % 20 < 12, step = y - top;
      if (step < 0) { if (tooth) p.set(PAD + x, PAD + y, step < -6 ? cap[0] : (x + 5) % 20 === 11 ? cap[4] : cap[1]); continue; }
      p.set(PAD + x, PAD + y, step < 7 ? (step === 0 ? cap[0] : cap[2]) : step < 9 ? face[4]
        : brickTone(y > high - 12 ? [face[1], face[2], face[3], face[3], face[4]] : face, x, y, seed));
    }
    return p;
  },
  // A palisade of sharpened logs.
  timber(p, { side, len, seed }) {
    const r = RAMP.wood, b = RAMP.bark, edge = softInk(b);
    if (side === 'left' || side === 'right') {
      const cx = side === 'left' ? 12 : 4;
      for (let y = 0; y < len; y += 9) {
        const wide = 15 + Math.floor(speck(y, 1, seed) * 3);
        p.box(PAD + cx, PAD + y, wide, 13, b[1], edge, 3).ellipse(PAD + cx + 3, PAD + y + 1, wide - 6, 8, r[1]).ellipse(PAD + cx + 5, PAD + y + 2, wide - 10, 5, r[0]).rect(PAD + cx + 2, PAD + y + 10, wide - 4, 2, b[3]);
      }
      return p;
    }
    const high = side === 'top' ? WALL_H * TILE : TILE + 2, top = side === 'top' ? 8 : 0;
    for (let x = 0, i = 0; x < len; x += 10, i++) {
      const w = Math.min(10, len - x), up = top + Math.floor(speck(i, 3, seed) * 6);
      for (let y = up; y < high; y++) {
        const cut = Math.max(0, 4 - Math.floor((y - up) / 2));
        for (let k = cut; k < w - cut; k++) {
          const tip = y - up < 9;
          p.set(PAD + x + k, PAD + y, k === cut || k === w - 1 - cut || y === up ? edge : k < 3 ? (tip ? r[0] : b[0]) : k < 6 ? (tip ? r[1] : b[1]) : tip ? r[3] : b[2]);
        }
      }
    }
    for (const y of side === 'top' ? [24, 48] : [14]) p.rect(PAD, PAD + y, len, 5, edge).rect(PAD, PAD + y + 1, len, 3, r[3]).rect(PAD, PAD + y + 1, len, 1, r[1]);
    for (let x = 14; x < len - 4; x += 30) for (const y of side === 'top' ? [23, 47] : [13]) p.rect(PAD + x, PAD + y, 4, 7, RAMP.bone[2]).rect(PAD + x, PAD + y + 2, 4, 1, RAMP.bone[4]).rect(PAD + x, PAD + y + 5, 4, 1, RAMP.bone[4]);
    return p;
  },
};

export function wallPix(wall, tones) {
  const seed = hash(`wall:${wall.x}:${wall.y}:${wall.side}`) % 100000, len = wall.w * TILE;
  const across = wall.side === 'left' || wall.side === 'right';
  const p = new Pix((across ? TILE : len) + PAD * 2, (across ? len : wall.side === 'top' ? WALL_H * TILE : TILE) + PAD * 2);
  PAINT[tones.build ?? 'brick'](p, { side: wall.side, len, tones, seed });
  p.outline(mix(tones.trim, '#140e1c', 0.4));
  // The shadow a wall throws on the floor in front of it.
  p.behind(() => {
    if (wall.side === 'top') p.rect(PAD, p.h - PAD, len, 5, '#140e1c60').rect(PAD, p.h - PAD + 5, len, 3, '#140e1c30');
    else if (wall.side === 'bottom') p.rect(PAD, p.h - PAD, len, 7, '#140e1c50');
    else p.rect(PAD + TILE - 2, PAD, 7, len, '#140e1c40');
  });
  return p;
}

const sprites = new Map();

export function wallSprite(wall, tones) {
  const key = `${wall.x}|${wall.y}|${wall.w}|${wall.side}|${wall.color}`;
  if (!sprites.has(key)) {
    if (sprites.size > 600) sprites.clear();
    sprites.set(key, { image: pixToCanvas(wallPix(wall, tones)), ox: PAD, oy: PAD });
  }
  return sprites.get(key);
}
