import { between, clouds, flame, glow, pick, random, shadow, shard, sheet, shifted, softInk, stones } from '../brush.js';
import { INK, RAMP } from '../palette.js';

// The sites that peons work at. Each one is as wide as its footprint and is worked on from the tile below.

// A heap of rock with a lumpy outline. (cx, by) is the middle of its foot.
export function mound(p, cx, by, w, h, ramp, seed, size = 11) {
  const half = w / 2, x0 = Math.floor(cx - half);
  const crest = x => {
    const t = (x + 0.5 - cx) / half;
    return Math.abs(t) >= 1 ? 0 : Math.pow(1 - Math.pow(Math.abs(t), 2.6), 0.7) * h * (0.78 + clouds(x, 3, 12, seed) * 0.34);
  };
  stones(p, x0, by - Math.ceil(h * 1.2), w, Math.ceil(h * 1.2), ramp, seed, { size, crack: ramp[4], inside: (x, y) => by - y <= crest(x) });
  return crest;
}

function nugget(p, x, y, size, ramp) {
  const s = size;
  p.poly([[x, y - s], [x + s, y - s * 0.3], [x + s * 0.7, y + s], [x - s * 0.7, y + s], [x - s, y - s * 0.3]], softInk(ramp));
  p.poly([[x, y - s + 1], [x + s - 1, y - s * 0.3], [x + s * 0.6, y + s - 1], [x - s * 0.6, y + s - 1], [x - s + 1, y - s * 0.3]], ramp[2]);
  p.rect(Math.round(x - s * 0.4), Math.round(y - s * 0.5), Math.max(1, Math.round(s * 0.7)), Math.max(1, Math.round(s * 0.6)), ramp[1]).set(Math.round(x - s * 0.3), Math.round(y - s * 0.5), ramp[0]);
}

const ORES = {
  gold: { rock: RAMP.stone, ore: RAMP.gold, light: '#ffdc58' },
  iron: { rock: RAMP.slate, ore: RAMP.iron, light: null },
  ember: { rock: ['#7a6266', '#5e4a50', '#483840', '#362a32', '#241b24'], ore: RAMP.ember, light: '#f8822a' },
};

function vein({ p, W, H, seed, rand, variant }) {
  const { rock, ore, light } = ORES[variant];
  const crest = mound(p, W / 2, H - 2, W - 4, 38, rock, seed % 997);
  p.outline(softInk(rock));
  for (let n = 0, count = Math.round(W / 9); n < count; n++) {
    const x = Math.round(W * (0.12 + 0.76 * (n + rand() * 0.7) / count)), top = crest(x);
    if (top < 12) continue;
    nugget(p, x, Math.round(H - 6 - rand() * (top - 13)), between(rand, 3, 5), ore);
  }
  for (let n = 0; n < 5; n++) { const x = between(rand, 3, W - 8), y = H - 3 + between(rand, 0, 3); p.rect(x, y, 4, 3, softInk(ore)).rect(x + 1, y, 2, 2, ore[1]); }
  if (light) glow(p, W / 2, H - 4, W * 0.56, 16, light, 0.24);
}

function crystals(ramp, rock, light) {
  return ({ p, W, H, seed, rand }) => {
    const spots = [[0.2, 26, -4], [0.8, 24, 5], [0.36, 40, -3], [0.64, 36, 3], [0.5, 47, 0], [0.12, 16, -4], [0.9, 15, 4]];
    for (const [t, h, lean] of spots) shard(p, Math.round(W * t), H - 8, between(rand, 11, 14), h + between(rand, -4, 4), lean, ramp);
    mound(p, W / 2, H - 1, W - 4, 13, rock, seed % 997, 9);
    p.outline(softInk(rock));
    for (const [t, h, lean] of [[0.26, 15, -3], [0.7, 17, 3]]) shard(p, Math.round(W * t), H - 1, 9, h, lean, ramp);
    glow(p, W / 2, H - 6, W * 0.56, 18, light, 0.26);
  };
}

function lumber({ p, W, H, rand }) {
  const left = rand() < 0.5, pileX = left ? 2 : W - 58, blockX = left ? W - 30 : 4;
  for (const [row, n] of [[0, 3], [1, 2], [2, 1]]) for (let i = 0; i < n; i++) {
    const x = pileX + 1 + row * 9 + i * 18, y = H - 17 - row * 13;
    p.ellipse(x, y, 19, 17, softInk(RAMP.bark)).ellipse(x + 1, y + 1, 17, 15, RAMP.bark[1]).ellipse(x + 3, y + 3, 13, 11, RAMP.wood[1]).ellipse(x + 5, y + 5, 9, 7, RAMP.wood[2]).ellipse(x + 6, y + 6, 6, 4, RAMP.wood[0]).rect(x + 9, y + 7, 2, 2, RAMP.wood[3]);
  }
  p.round(blockX, H - 17, 26, 17, softInk(RAMP.bark), 3).round(blockX + 1, H - 14, 24, 13, RAMP.bark[2], 2).rect(blockX + 4, H - 12, 3, 10, RAMP.bark[1]).rect(blockX + 13, H - 11, 2, 9, RAMP.bark[3]).rect(blockX + 19, H - 12, 3, 10, RAMP.bark[3]);
  p.ellipse(blockX + 1, H - 20, 24, 11, softInk(RAMP.bark)).ellipse(blockX + 2, H - 19, 22, 9, RAMP.wood[1]).ellipse(blockX + 6, H - 17, 14, 5, RAMP.wood[2]).ellipse(blockX + 9, H - 16, 7, 2, RAMP.wood[0]);
  p.line(blockX + 4, H - 38, blockX + 13, H - 18, RAMP.bark[3]).line(blockX + 5, H - 38, blockX + 14, H - 18, RAMP.wood[2]).line(blockX + 6, H - 38, blockX + 15, H - 18, RAMP.wood[1]);
  p.poly([[blockX + 9, H - 24], [blockX + 20, H - 28], [blockX + 22, H - 17], [blockX + 13, H - 15]], softInk(RAMP.iron)).poly([[blockX + 11, H - 23], [blockX + 19, H - 26], [blockX + 20, H - 18], [blockX + 14, H - 17]], RAMP.iron[1]);
  for (let n = 0; n < 9; n++) p.rect(between(rand, 2, W - 6), H - 3 + between(rand, 0, 4), 3, 1, RAMP.wood[n % 2]);
}

function anvil({ p, W, H, frame }) {
  // A small stone forge with a fire in it, then the anvil on its block.
  stones(p, 4, H - 34, 34, 33, RAMP.stone, 7, { size: 10, inside: (x, y) => y > H - 34 + Math.pow((x - 21) / 17, 4) * 9 });
  p.outline(softInk(RAMP.stone));
  p.round(11, H - 22, 20, 18, '#241b26', 4).round(12, H - 20, 18, 15, '#5e1a22', 4);
  flame(p, 21, H - 7, 15, 14, frame);
  p.rect(9, H - 6, 24, 4, RAMP.stone[1]).rect(9, H - 3, 24, 1, RAMP.stone[3]);
  p.box(14, H - 48, 14, 16, RAMP.stone[3], softInk(RAMP.stone), 1).rect(16, H - 46, 4, 12, RAMP.stone[2]).rect(12, H - 50, 18, 4, softInk(RAMP.stone)).rect(13, H - 49, 16, 2, RAMP.stone[1]);
  const x = W - 46, i = RAMP.iron, edge = softInk(i);
  p.box(x + 9, H - 14, 24, 13, RAMP.bark[2], softInk(RAMP.bark), 2).rect(x + 11, H - 12, 3, 10, RAMP.bark[1]).rect(x + 22, H - 12, 2, 10, RAMP.bark[3]);
  p.poly([[x, H - 28], [x + 38, H - 30], [x + 38, H - 22], [x + 28, H - 19], [x + 28, H - 13], [x + 12, H - 13], [x + 13, H - 19], [x + 4, H - 23]], edge);
  p.rect(x + 9, H - 28, 28, 5, i[2]).rect(x + 9, H - 28, 28, 2, i[0]).rect(x + 3, H - 27, 7, 3, i[2]).rect(x + 14, H - 23, 13, 9, i[3]).rect(x + 14, H - 23, 4, 9, i[2]);
  p.rect(x + 16, H - 31, 14, 3, RAMP.ember[2]).rect(x + 16, H - 31, 14, 1, RAMP.ember[0]);
  glow(p, 21, H - 6, 34, 14, '#f8822a', 0.3);
}

function scaffold({ p, W, H, seed, rand }) {
  const s = [RAMP.white[1], RAMP.stone[0], RAMP.stone[1], RAMP.stone[2], RAMP.stone[4]];
  // A tower that is still being built: the left side is already higher than the right one.
  const high = x => (x < W * 0.34 ? 44 : x < W * 0.62 ? 32 : 18) + ((x >> 3) % 2) * 3;
  stones(p, 12, H - 50, W - 24, 49, s, seed % 997, { size: 11, inside: (x, y) => H - y <= high(x) });
  p.outline(softInk(RAMP.stone));
  const pole = (x, top) => p.rect(x, top, 5, H - top, softInk(RAMP.wood)).rect(x + 1, top + 1, 2, H - top - 2, RAMP.wood[1]).rect(x + 3, top + 1, 1, H - top - 2, RAMP.wood[3]);
  for (const x of [5, W >> 1, W - 10]) pole(x, H - 54 + (x === W >> 1 ? 8 : 0));
  const plank = (x, y, w) => p.rect(x, y, w, 5, softInk(RAMP.wood)).rect(x + 1, y + 1, w - 2, 1, RAMP.wood[0]).rect(x + 1, y + 2, w - 2, 2, RAMP.wood[2]);
  plank(1, H - 38, W - 2);
  plank(1, H - 19, W - 2);
  p.line(9, H - 20, (W >> 1) + 1, H - 36, RAMP.wood[3]).line(9, H - 19, (W >> 1) + 1, H - 35, RAMP.wood[1]);
  const bx = W - between(rand, 26, 34);
  for (const [dx, dy] of [[0, 0], [9, 0], [4, -6]]) p.box(bx + dx, H - 45 + dy, 10, 7, RAMP.red[2], softInk(RAMP.red), 1).rect(bx + dx + 1, H - 44 + dy, 8, 1, RAMP.red[1]);
}

function runes({ p, W, H, seed, rand, frame }) {
  const r = RAMP.slate, lit = [RAMP.arcane, RAMP.frost, RAMP.fel][seed % 3];
  const glyphs = [['#.#', '.#.', '#.#', '.#.'], ['##.', '.#.', '.##', '#..'], ['.#.', '###', '.#.', '#.#'], ['#..', '###', '..#', '.#.']];
  for (const [t, h, w] of [[0.18, 40, 21], [0.82, 37, 21], [0.5, 50, 25]]) {
    const x = Math.round(W * t - w / 2), top = H - h;
    stones(p, x, top, w, h - 1, r, (seed + h) % 997, { size: 22, inside: (i, j) => j - top >= Math.abs(i - x - w * 0.42) * 0.35 - 1 });
    p.outline(softInk(r));
    for (let n = 0; n < Math.floor((h - 16) / 13); n++) {
      const g = pick(rand, glyphs), gx = x + (w >> 1) - 4, gy = top + 12 + n * 13;
      g.forEach((row, j) => [...row].forEach((c, i) => c === '#' && p.rect(gx + i * 3, gy + j * 2, 3, 2, lit[(n + (frame ?? 0)) % 2])));
    }
  }
  for (let n = 0; n < 5; n++) p.rect(between(rand, 6, W - 8), H - between(rand, 20, 52), 2, 2, lit[0]);
  glow(p, W / 2, H - 2, W * 0.52, 14, lit[1], 0.28);
}

function dig({ p, W, H, seed, rand }) {
  const d = RAMP.bark, b = RAMP.bone, edge = softInk(b);
  mound(p, W / 2, H - 1, W - 2, 20, [d[0], d[0], d[1], d[2], d[3]], seed % 997, 13);
  p.outline(softInk(d));
  // Ribs of something large, and its skull.
  const at = Math.round(W * 0.6);
  for (let i = 0; i < 4; i++) {
    const x = at - 14 + i * 11;
    for (let k = 0; k < 24; k++) { const bend = Math.round(Math.sin(k / 24 * Math.PI) * 6); p.rect(x - bend, H - 11 - k, 5, 1, edge); }
    for (let k = 1; k < 23; k++) { const bend = Math.round(Math.sin(k / 24 * Math.PI) * 6); p.rect(x - bend + 1, H - 11 - k, 3, 1, k > 15 ? b[1] : b[2]).set(x - bend + 1, H - 11 - k, b[0]); }
  }
  const sx = 8 + between(rand, 0, 3), sy = H - 32;
  p.ellipse(sx, sy, 25, 21, edge).ellipse(sx + 1, sy + 1, 23, 19, b[1]).ellipse(sx + 3, sy + 2, 12, 8, b[0]).round(sx + 5, sy + 16, 16, 10, edge, 2).round(sx + 6, sy + 16, 14, 9, b[2], 1);
  p.ellipse(sx + 4, sy + 8, 7, 7, INK).ellipse(sx + 14, sy + 8, 7, 7, INK).rect(sx + 11, sy + 15, 3, 3, INK);
  for (let i = 0; i < 4; i++) p.rect(sx + 8 + i * 3, sy + 20, 1, 4, edge);
  p.poly([[sx + 1, sy + 5], [sx - 4, sy - 5], [sx + 6, sy + 1]], b[2]).poly([[sx + 24, sy + 5], [sx + 29, sy - 5], [sx + 19, sy + 1]], b[3]);
}

function scrolls({ p, W, H, rand, frame }) {
  const w = RAMP.wood, edge = softInk(w);
  p.box(2, H - 18, W - 4, 18, w[3], edge, 1).rect(4, H - 14, W - 8, 12, w[2]);
  for (let x = 6; x < W - 12; x += 28) p.box(x, H - 12, 24, 9, w[3], edge, 1).rect(x + 10, H - 9, 4, 2, RAMP.gold[1]);
  p.box(0, H - 30, W, 15, w[1], edge, 2).rect(2, H - 29, W - 4, 2, w[0]).rect(2, H - 18, W - 4, 2, w[3]);
  const b = RAMP.bone, tome = (W >> 1) - 15;
  p.poly([[tome, H - 32], [tome + 15, H - 35], [tome + 30, H - 32], [tome + 30, H - 21], [tome + 15, H - 23], [tome, H - 21]], softInk(RAMP.red)).poly([[tome + 1, H - 32], [tome + 15, H - 34], [tome + 15, H - 24], [tome + 1, H - 22]], b[0]).poly([[tome + 15, H - 34], [tome + 29, H - 32], [tome + 29, H - 22], [tome + 15, H - 24]], b[1]);
  for (let i = 0; i < 4; i++) p.rect(tome + 4, H - 31 + i * 2, between(rand, 6, 9), 1, b[3]).rect(tome + 18, H - 31 + i * 2, between(rand, 5, 9), 1, b[3]);
  for (const x of [6, W - 24]) for (let i = 0; i < 3; i++) p.box(x + (i === 2 ? 4 : 0), H - 25 - i * 5, 17, 6, b[1], softInk(b), 1).rect(x + (i === 2 ? 4 : 0) + 1, H - 24 - i * 5, 15, 1, b[0]).rect(x + 7 + (i === 2 ? 4 : 0), H - 24 - i * 5, 2, 4, pick(rand, [RAMP.red, RAMP.blue, RAMP.green])[2]);
  const cx = W - 5;
  p.rect(cx - 2, H - 36, 4, 9, RAMP.white[1]).rect(cx + 1, H - 36, 1, 9, RAMP.white[3]);
  flame(p, cx, H - 37, 5, 7, frame ?? 0);
}

const SITES = {
  gold: vein, iron: vein, ember: vein, lumber, anvil, scaffold, runes, bones: dig, scrolls,
  crystal: crystals(RAMP.arcane, ['#8d7fae', '#6f6192', '#564a76', '#40365a', '#2b2440'], '#b063e4'),
  frost: crystals(RAMP.frost, ['#ffffff', '#e4f4fa', '#bcdcea', '#8bb4cc', '#567e9c'], '#86cbe6'),
};

export const SITE_KINDS = Object.keys(SITES);

export function work({ w, h, variant = 'gold', seed, frame }) {
  const { p, ox, oy, W, H } = sheet(Math.max(w, 2), h, 58, 8, 8), inner = sheet(Math.max(w, 2), h, 58, 8, 8).p;
  // Painters think in footprint pixels, so they get a view that is moved by the margins.
  const view = shifted(inner, ox, oy);
  SITES[variant]({ p: view, W, H, seed, rand: random(seed), variant, frame });
  p.blit(inner, 0, 0);
  shadow(p, ox - 2, oy + H - 10, W + 4, 15);
  return { pix: p, ox, oy };
}
