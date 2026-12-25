import { Pix, mix } from './pix.js';
import { INK, RAMP, SHADOW } from './palette.js';

export function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = (rand, list) => list[Math.floor(rand() * list.length)];

export const between = (rand, min, max) => min + Math.floor(rand() * (max - min + 1));

// A sprite buffer for a prop: `up` pixels stick out above the footprint, `side` on both sides.
export function sheet(w, h, up = 0, side = 0, down = 4) {
  const p = new Pix(w * 32 + side * 2, h * 32 + up + down);
  return { p, ox: side, oy: up, W: w * 32, H: h * 32 };
}

export const shadow = (p, x, y, w, h) => p.behind(() => p.ellipse(x, y, w, h, SHADOW));

export const softInk = ramp => mix(ramp[4], INK, 0.55);

// Box seen from the front and slightly above: lit top, shaded front, one outline.
export function block(p, x, y, w, h, top, ramp, edge = softInk(ramp), cut = 1) {
  p.box(x, y, w, h, ramp[2], edge, cut);
  p.rect(x + 1, y + 1, w - 2, top, ramp[1]);
  p.rect(x + 1 + cut, y + 1, w - 2 - cut * 2, 1, ramp[0]);
  p.rect(x + 1, y + 1 + top, w - 2, 1, ramp[3]);
  p.rect(x + 1 + cut, y + h - 2, w - 2 - cut * 2, 1, ramp[3]);
  return p;
}

// Leaf along a line. It is widest a third of the way in and has a lit upper half and a mid rib.
export function leaf(p, x0, y0, x1, y1, width, ramp, { rib = true } = {}) {
  const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
  const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  const steps = Math.ceil(len * 2);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const half = width / 2 * Math.sin(Math.PI * Math.pow(t, 0.72));
    for (let k = -half; k <= half; k += 0.5) {
      const up = ny < 0 ? k : -k;
      p.set(Math.round(x0 + (x1 - x0) * t + nx * k), Math.round(y0 + (y1 - y0) * t + ny * k),
        up > half * 0.45 ? ramp[0] : up > -half * 0.3 ? ramp[1] : ramp[2]);
    }
  }
  if (rib) for (let s = 0; s <= steps * 0.8; s++) {
    p.set(Math.round(x0 + (x1 - x0) * s / steps), Math.round(y0 + (y1 - y0) * s / steps), ramp[3]);
  }
}

// One fluffy ball of leaves. Tone borders are scalloped so they read as leaf clusters.
export function puff(p, cx, cy, rx, ry, ramp, rand) {
  const phase = rand() * 6;
  const scallop = (x, y) => Math.abs(((x + (Math.floor(y / 5) % 2) * 3 + 600 + phase) % 7) - 3.5) / 3.5;
  for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    const angle = Math.atan2(dy, dx);
    const edge = 1 + 0.035 * Math.abs(Math.sin(angle * Math.round((rx + ry) / 4) + phase)) * 2 - 0.03;
    const r = Math.hypot(dx, dy);
    if (r > edge) continue;
    const v = dy + dx * 0.32 + scallop(x, y) * 0.24;
    p.set(x, y, r > edge - 1.15 / Math.min(rx, ry) ? ramp[v > -0.35 ? 4 : 3]
      : v < -0.02 ? ramp[1] : v < 0.42 ? ramp[2] : v < 0.86 ? ramp[3] : ramp[4]);
  }
  for (let i = 0; i < rx * ry / 34; i++) {
    const a = rand() * 6.28, d = Math.sqrt(rand()) * 0.72;
    const x = Math.round(cx + Math.cos(a) * d * rx), y = Math.round(cy + Math.sin(a) * d * ry);
    const v = (y - cy) / ry + (x - cx) / rx * 0.32;
    const tone = v < -0.25 ? ramp[0] : v < 0.3 ? ramp[1] : ramp[2];
    p.set(x, y, tone);
    p.set(x + 1, y, tone);
    p.set(x + 2, y + 1, tone);
    p.set(x - 1, y + 1, tone);
  }
}

// Pot with an ellipse of soil. (cx, by) is the bottom centre.
export function pot(p, cx, by, w, h, ramp) {
  const x = cx - (w >> 1), edge = softInk(ramp);
  for (let j = 0; j <= h; j++) {
    const inset = Math.round(Math.pow(Math.min(j, h - 1) / h, 1.6) * w * 0.2);
    p.rect(x + inset - (j < h ? 1 : 0), by - h + j, w - inset * 2 + (j < h ? 2 : 0), 1, edge);
  }
  p.round(x - 2, by - h - 3, w + 4, 6, edge, 1);
  for (let j = 0; j < h; j++) {
    const inset = Math.round(Math.pow(j / h, 1.6) * w * 0.2);
    p.rect(x + inset, by - h + j, w - inset * 2, 1, ramp[2]);
    p.rect(x + inset, by - h + j, Math.max(2, w >> 2), 1, ramp[1]);
    p.rect(x + w - inset - Math.max(2, w >> 2), by - h + j, Math.max(2, w >> 2), 1, ramp[3]);
  }
  p.round(x - 1, by - h - 2, w + 2, 4, ramp[1], 1);
  p.rect(x + 1, by - h - 1, w - 2, 2, RAMP.bark[3]);
  p.rect(x, by - h + 2, w, 1, ramp[3]);
}

export function bookRow(p, x, y, w, h, rand, tones) {
  for (let i = x; i < x + w - 1;) {
    if (rand() < 0.09) { i += 2; continue; }
    const bw = Math.min(between(rand, 2, 4), x + w - i);
    const bh = h - between(rand, 0, Math.min(3, h - 3));
    const tone = pick(rand, tones);
    p.rect(i, y + h - bh, bw, bh, tone);
    p.rect(i, y + h - bh, 1, bh, mix(tone, '#ffffff', 0.35));
    if (bw > 2) p.rect(i, y + h - bh + 2, bw, 1, mix(tone, '#ffffff', 0.55));
    p.rect(i + bw - 1, y + h - bh + 1, 1, bh - 1, mix(tone, INK, 0.3));
    i += bw;
  }
}

// A steady number from 0 to 1 for a point of a grid.
export function speck(x, y, seed) {
  let h = Math.imul(x ^ (seed * 374761393), 668265263) ^ Math.imul(y + 1013, 2147483647 - 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = t => t * t * (3 - 2 * t);

// Soft clouds from 0 to 1. `cell` is their size in pixels. With `loop`, the pattern repeats after that many cells.
export function clouds(x, y, cell, seed, loop = 0) {
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
  const fx = smooth(x / cell - gx), fy = smooth(y / cell - gy);
  const at = (i, j) => (loop ? speck(((i % loop) + loop) % loop, ((j % loop) + loop) % loop, seed) : speck(i, j, seed));
  const top = at(gx, gy) * (1 - fx) + at(gx + 1, gy) * fx;
  const low = at(gx, gy + 1) * (1 - fx) + at(gx + 1, gy + 1) * fx;
  return top * (1 - fy) + low * fy;
}

// Which stone of a random pavement a pixel lies on: distance to the crack and place on the stone, both in pixels.
export function stoneAt(x, y, size, seed, { loop = 0, flat = 1 } = {}) {
  const px = x / size, py = y * flat / size;
  const cx = Math.floor(px), cy = Math.floor(py);
  const turn = v => (loop ? ((v % loop) + loop) % loop : v);
  let first = 9, second = 9, dx = 0, dy = 0, id = 0;
  for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
    const a = speck(turn(i), turn(j), seed), b = speck(turn(i), turn(j), seed + 77);
    const sx = i + 0.15 + a * 0.7, sy = j + 0.15 + b * 0.7;
    const d = Math.hypot(px - sx, py - sy);
    if (d < first) { second = first; first = d; dx = px - sx; dy = py - sy; id = a * 0.5 + b * 0.5; } else if (d < second) second = d;
  }
  return { edge: (second - first) * size, dx, dy, id };
}

// Fills a shape with packed stones that are lit from the upper left.
export function stones(p, x, y, w, h, ramp, seed, { size = 12, flat = 1, crack = ramp[4], inside = null } = {}) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    if (inside && !inside(i, j)) continue;
    const s = stoneAt(i, j, size, seed, { flat });
    const v = s.dx + s.dy * 1.3 + (s.id - 0.5) * 0.7;
    p.set(i, j, s.edge < 1.3 ? crack : v < -0.62 ? ramp[0] : v < -0.12 ? ramp[1] : v < 0.38 ? ramp[2] : ramp[3]);
  }
  return p;
}

// Flame with a white-hot heart. (cx, by) is the middle of its foot. `frame` makes it flicker.
export function flame(p, cx, by, w, h, frame, ramp = RAMP.ember) {
  for (let y = 0; y < h; y++) {
    const t = y / h;
    const sway = Math.sin(frame * 2.1 + t * 4) * t * w * 0.22;
    const half = w / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, (1 - t) * 0.86 + 0.06)), 0.8) * (1 - t * 0.55) * (0.92 + 0.1 * Math.sin(frame * 1.7 + y));
    for (let x = -Math.ceil(half); x <= Math.ceil(half); x++) {
      const r = Math.abs(x) / Math.max(0.8, half);
      if (r > 1) continue;
      const heat = r + t * 0.85;
      p.set(Math.round(cx + x + sway), by - y, heat < 0.42 ? ramp[0] : heat < 0.78 ? ramp[1] : heat < 1.12 ? ramp[2] : ramp[3]);
    }
  }
  for (let k = 0; k < 2; k++) p.set(Math.round(cx + Math.sin(frame * 3 + k * 2.4) * w * 0.4), by - h - 1 - ((frame * 3 + k * 4) % 6), ramp[1]);
}

// Soft light on the ground around something that burns or glows.
export function glow(p, cx, cy, rx, ry, color, strength = 0.3) {
  p.behind(() => {
    for (const [k, a] of [[0.45, 1], [0.72, 0.6], [1, 0.3]]) {
      const alpha = Math.round(255 * strength * a).toString(16).padStart(2, '0');
      p.ellipse(Math.round(cx - rx * k), Math.round(cy - ry * k), Math.round(rx * k * 2), Math.round(ry * k * 2), color + alpha);
    }
  });
}

// A cut crystal that stands on (cx, by) and leans by `lean` pixels.
export function shard(p, cx, by, w, h, lean, ramp) {
  const edge = mix(ramp[4], INK, 0.4), half = w / 2, tip = [cx + lean, by - h], neck = Math.round(h * 0.28);
  p.poly([[cx - half, by], [cx - half + lean * 0.7, by - h + neck], tip, [cx + half + lean * 0.7, by - h + neck], [cx + half, by]], edge);
  p.poly([[cx - half + 1, by - 1], [cx - half + 1 + lean * 0.7, by - h + neck], [cx + lean, by - h + 2], [cx + lean * 0.7, by - h + neck + 1], [cx, by - 1]], ramp[1]);
  p.poly([[cx, by - 1], [cx + lean * 0.7, by - h + neck + 1], [cx + lean, by - h + 2], [cx + half - 1 + lean * 0.7, by - h + neck], [cx + half - 1, by - 1]], ramp[3]);
  p.line(Math.round(cx), by - 2, Math.round(cx + lean * 0.7), by - h + neck + 1, ramp[2]);
  p.line(Math.round(cx - half + 2), by - 3, Math.round(cx - half + 2 + lean * 0.7), by - h + neck + 2, ramp[0]);
}

// A round log seen from the side, with its cut end on the right.
export function log(p, x, y, w, h, ramp = RAMP.wood) {
  p.box(x, y, w, h, RAMP.bark[2], softInk(RAMP.bark), 2);
  p.rect(x + 2, y + 1, w - 4, Math.max(1, h >> 2), RAMP.bark[1]).rect(x + 2, y + h - 2 - (h >> 3), w - 4, 1 + (h >> 3), RAMP.bark[3]);
  for (let i = x + 4; i < x + w - 6; i += 7) p.rect(i, y + (h >> 1), 3, 1, RAMP.bark[3]);
  const d = Math.max(4, Math.round(h * 0.7));
  p.ellipse(x + w - d, y, d, h, softInk(RAMP.bark)).ellipse(x + w - d + 1, y + 1, d - 2, h - 2, ramp[1]);
  if (h > 6) p.ellipse(x + w - d + 2, y + 3, d - 4, h - 6, ramp[3]).ellipse(x + w - d + 2, y + 3, Math.max(1, d - 5), Math.max(1, h - 7), ramp[0]);
}

// The same drawing calls with (0, 0) at the corner of the footprint.
export function shifted(p, dx, dy) {
  const move = {
    set: (x, y, ...rest) => p.set(x + dx, y + dy, ...rest), rect: (x, y, ...rest) => p.rect(x + dx, y + dy, ...rest),
    round: (x, y, ...rest) => p.round(x + dx, y + dy, ...rest), box: (x, y, ...rest) => p.box(x + dx, y + dy, ...rest),
    frame: (x, y, ...rest) => p.frame(x + dx, y + dy, ...rest), ellipse: (x, y, ...rest) => p.ellipse(x + dx, y + dy, ...rest),
    line: (x0, y0, x1, y1, c) => p.line(x0 + dx, y0 + dy, x1 + dx, y1 + dy, c), poly: (points, c) => p.poly(points.map(([x, y]) => [x + dx, y + dy]), c),
    art: (x, y, ...rest) => p.art(x + dx, y + dy, ...rest), blit: (src, x, y, more) => p.blit(src, x + dx, y + dy, more),
    behind: paint => p.behind(() => paint(view)), inside: paint => p.inside(() => paint(view)), outline: c => p.outline(c), has: (x, y) => p.has(x + dx, y + dy),
  };
  const view = Object.fromEntries(Object.entries(move).map(([name, run]) => [name, (...args) => { const out = run(...args); return name === 'has' ? out : view; }]));
  return view;
}
