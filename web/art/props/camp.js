import { between, flame, glow, log, pick, random, shadow, sheet, shifted, softInk, stoneAt } from '../brush.js';
import { INK, RAMP } from '../palette.js';
import { mix } from '../pix.js';

// Seats, tables, fires and hides of a war camp.

// `v` draws with (0, 0) at the corner of the footprint.
const place = (w, h, up, side = 4, down = 4) => {
  const s = sheet(w, h, up, side, down);
  return { ...s, v: shifted(s.p, s.ox, s.oy), done: { pix: s.p, ox: s.ox, oy: s.oy } };
};

const WOOD = softInk(RAMP.wood), BARK = softInk(RAMP.bark);

function stump(v, x, y, w, h) {
  const b = RAMP.bark, r = RAMP.wood;
  v.round(x, y + 3, w, h - 3, BARK, 3).round(x + 1, y + 5, w - 2, h - 6, b[1], 2).rect(x + 2, y + 6, 3, h - 8, b[0]).rect(x + (w >> 1), y + 6, 2, h - 8, b[2]).rect(x + w - 5, y + 6, 3, h - 8, b[3]);
  v.ellipse(x, y, w, 9, BARK).ellipse(x + 1, y + 1, w - 2, 7, r[1]).ellipse(x + 4, y + 2, w - 8, 4, r[2]).ellipse(x + 7, y + 3, Math.max(2, w - 14), 2, r[0]);
}

export function chair({ w, h, variant = 'stump', seed }) {
  const rand = random(seed), { p, ox, oy, W, H, v, done } = place(w, h, 4);
  const cx = W >> 1;
  if (variant === 'spot') {
    // Trodden ground with chips of whatever is worked on here.
    v.ellipse(cx - 13, H - 14, 26, 12, '#140e1c3c');
    for (let i = 0; i < 12; i++) {
      const x = cx - 14 + between(rand, 0, 25), y = H - 15 + between(rand, 0, 12), r = pick(rand, [RAMP.stone, RAMP.slate, RAMP.stone]);
      v.rect(x, y, 4, 3, r[3]).rect(x, y, 3, 2, r[1]).set(x, y, r[0]);
    }
    return done;
  }
  shadow(p, ox + cx - 13, oy + H - 11, 27, 11);
  if (variant === 'keg') {
    const r = RAMP.wood, i = RAMP.iron;
    v.box(cx - 9, H - 19, 19, 17, r[2], WOOD, 3).rect(cx - 7, H - 16, 3, 13, r[1]).rect(cx + 5, H - 16, 3, 13, r[3]).rect(cx - 9, H - 13, 19, 2, i[3]).rect(cx - 9, H - 6, 19, 2, i[3]).rect(cx - 7, H - 13, 6, 1, i[1]);
    v.ellipse(cx - 9, H - 21, 19, 8, WOOD).ellipse(cx - 8, H - 20, 17, 6, r[1]).rect(cx - 6, H - 18, 13, 1, r[3]);
  } else if (variant === 'stool') {
    const r = RAMP.wood;
    for (const x of [cx - 8, cx - 1, cx + 6]) v.rect(x, H - 13, 3, 11, WOOD).rect(x + 1, H - 13, 1, 10, r[2]);
    v.ellipse(cx - 10, H - 19, 21, 10, WOOD).ellipse(cx - 9, H - 18, 19, 7, RAMP.red[2]).ellipse(cx - 7, H - 18, 12, 4, RAMP.red[1]);
  } else stump(v, cx - 10, H - 20, 21, 18);
  return done;
}

const HIDES = { fur: RAMP.brown, red: RAMP.red, blue: RAMP.blue, teal: RAMP.teal };

export function sofa({ w, h, variant = 'fur', dir = 'down' }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 14);
  const cloth = HIDES[variant] || HIDES.fur, r = RAMP.wood;
  shadow(p, ox - 2, oy + H - 10, W + 4, 13);
  if (dir === 'up') {
    // The back of a settle, seen from behind.
    v.box(1, H - 32, W - 2, 28, r[2], WOOD, 2);
    for (let x = 1; x < W - 6; x += 12) v.rect(x, H - 31, 1, 26, WOOD).rect(x + 1, H - 31, 2, 26, r[1]).rect(x + 10, H - 31, 1, 26, r[3]);
    v.rect(0, H - 34, W, 6, WOOD).rect(1, H - 33, W - 2, 2, r[0]).rect(1, H - 31, W - 2, 2, r[2]);
    v.rect(8, H - 34, W - 16, 15, softInk(cloth)).rect(9, H - 33, W - 18, 12, cloth[2]).rect(9, H - 33, W - 18, 2, cloth[1]).rect(9, H - 23, W - 18, 2, RAMP.gold[2]);
    for (const x of [0, W - 7]) v.box(x, H - 38, 7, 36, r[2], WOOD, 1).rect(x + 2, H - 36, 1, 32, r[0]);
    return done;
  }
  for (const x of [5, W - 15]) v.box(x, H - 9, 10, 8, RAMP.bark[2], BARK, 1);
  log(v, 0, H - 20, W, 14);
  const from = Math.round(W * 0.16), wide = Math.round(W * 0.6);
  v.rect(from, H - 22, wide, 14, softInk(cloth)).rect(from + 1, H - 21, wide - 2, 12, cloth[2]).rect(from + 1, H - 21, wide - 2, 3, cloth[1]).rect(from + 1, H - 10, wide - 2, 1, cloth[3]);
  for (let x = from + 1; x < from + wide - 2; x += 4) v.rect(x, H - 8, 2, 3, variant === 'fur' ? cloth[3] : RAMP.gold[2]);
  return done;
}

export function armchair({ w, h, variant = 'throne', dir = 'down', seed }) {
  const rand = random(seed), { p, ox, oy, W, H, v, done } = place(w, h, 16);
  const cx = W >> 1;
  shadow(p, ox + cx - 15, oy + H - 11, 31, 13);
  if (variant === 'hay') {
    const g = RAMP.gold, edge = softInk(RAMP.brown);
    v.box(cx - 14, H - 19, 28, 17, '#c99a45', edge, 3).rect(cx - 12, H - 18, 24, 5, '#e6c06a');
    for (let i = 0; i < 34; i++) v.rect(cx - 12 + between(rand, 0, 21), H - 17 + between(rand, 0, 13), 3, 1, pick(rand, [g[0], '#a87a34', '#d8ac54']));
    v.rect(cx - 7, H - 19, 2, 17, RAMP.brown[2]).rect(cx + 5, H - 19, 2, 17, RAMP.brown[2]);
    return done;
  }
  const c = variant === 'fur' ? RAMP.brown : RAMP.purple, r = variant === 'fur' ? RAMP.bark : RAMP.stone, edge = softInk(r);
  const back = (x, y, bw, bh) => v.box(x, y, bw, bh, r[2], edge, 3).rect(x + 2, y + 2, bw - 4, 2, r[0]).rect(x + 1, y + 4, 3, bh - 7, r[1]).rect(x + bw - 4, y + 4, 3, bh - 7, r[3]);
  const horns = (x, y, bw) => v.poly([[x, y + 5], [x - 3, y - 6], [x + 5, y + 2]], RAMP.bone[1]).poly([[x + bw - 1, y + 5], [x + bw + 2, y - 6], [x + bw - 6, y + 2]], RAMP.bone[2]);
  if (dir === 'up') {
    horns(cx - 14, H - 38, 28);
    back(cx - 14, H - 38, 28, 35);
    v.round(cx - 9, H - 32, 18, 24, c[3], 2).round(cx - 8, H - 31, 16, 21, c[2], 2);
  } else {
    const side = dir === 'left' ? 1 : dir === 'right' ? -1 : 0;
    const bx = side ? cx - 7 + side * 8 : cx - 14, bw = side ? 14 : 28;
    if (!side) horns(bx, H - 40, bw);
    back(bx, H - 40, bw, 34);
    if (!side) v.round(cx - 10, H - 34, 20, 20, c[3], 3).round(cx - 9, H - 33, 18, 18, c[2], 3).rect(cx - 6, H - 31, 6, 2, c[1]);
    v.box(cx - 14, H - 16, 28, 14, r[2], edge, 2).round(cx - 12, H - 18, 24, 10, softInk(c), 2).round(cx - 11, H - 17, 22, 8, c[2], 2).rect(cx - 9, H - 16, 14, 2, c[1]);
    if (!side) for (const x of [cx - 15, cx + 10]) v.box(x, H - 22, 6, 20, r[1], edge, 1);
  }
  return done;
}

export function bench({ w, h }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 4);
  shadow(p, ox, oy + H - 9, W + 2, 11);
  for (const x of [6, W - 16]) v.box(x, H - 10, 10, 8, RAMP.stone[2], softInk(RAMP.stone), 1).rect(x + 1, H - 9, 8, 2, RAMP.stone[1]);
  log(v, 0, H - 20, W, 12);
  return done;
}

const MUG = (v, x, y) => v.box(x, y, 7, 8, RAMP.wood[2], WOOD, 1).rect(x + 1, y + 3, 5, 1, RAMP.iron[2]).rect(x + 1, y - 1, 5, 3, RAMP.white[0]).rect(x + 7, y + 2, 2, 4, WOOD);

function firePit(v, cx, H, frame) {
  for (const [dx, dy] of [[-15, -9], [-11, -13], [8, -13], [12, -9]]) v.ellipse(cx + dx, H + dy, 9, 7, softInk(RAMP.stone)).ellipse(cx + dx + 1, H + dy + 1, 7, 5, RAMP.stone[1]);
  v.ellipse(cx - 11, H - 13, 23, 11, '#3a2428');
  v.line(cx - 9, H - 5, cx + 7, H - 11, BARK).line(cx - 9, H - 4, cx + 7, H - 10, RAMP.bark[1]).line(cx - 9, H - 3, cx + 7, H - 9, RAMP.bark[3]);
  v.line(cx + 9, H - 5, cx - 7, H - 11, BARK).line(cx + 9, H - 4, cx - 7, H - 10, RAMP.bark[1]).line(cx + 9, H - 3, cx - 7, H - 9, RAMP.bark[3]);
  flame(v, cx, H - 6, 17, 24, frame);
  for (const [dx, dy] of [[-13, -5], [-6, -2], [2, -2], [9, -5]]) v.ellipse(cx + dx - 2, H + dy - 3, 10, 7, softInk(RAMP.stone)).ellipse(cx + dx - 1, H + dy - 2, 8, 5, RAMP.stone[2]).rect(cx + dx + 1, H + dy - 2, 4, 1, RAMP.stone[0]);
}

export function roundTable({ w, h, variant, seed, frame = 0 }) {
  const rand = random(seed), { p, ox, oy, W, H, v, done } = place(w, h, 14, 14, 8);
  const cx = W >> 1, look = variant || (w > 1 ? 'board' : pick(rand, ['fire', 'barrel']));
  if (look === 'fire') {
    firePit(v, cx, H - 2, frame);
    glow(p, ox + cx, oy + H - 8, 30, 14, '#f8822a', 0.3);
    return done;
  }
  shadow(p, ox + 1, oy + H - 11, W, 14);
  if (look === 'barrel') {
    const r = RAMP.wood;
    v.box(cx - 12, H - 25, 25, 23, r[2], WOOD, 4).rect(cx - 9, H - 20, 4, 17, r[1]).rect(cx + 6, H - 20, 4, 17, r[3]).rect(cx - 12, H - 17, 25, 2, RAMP.iron[3]).rect(cx - 12, H - 8, 25, 2, RAMP.iron[3]);
    v.ellipse(cx - 13, H - 28, 27, 12, WOOD).ellipse(cx - 12, H - 27, 25, 10, r[1]).rect(cx - 9, H - 24, 19, 1, r[3]).rect(cx - 10, H - 21, 21, 1, r[3]);
    MUG(v, cx - 8, H - 31);
    MUG(v, cx + 2, H - 29);
    return done;
  }
  const r = RAMP.wood;
  for (const x of [6, W - 14]) v.box(x, H - 14, 8, 13, r[3], WOOD, 1);
  v.box(0, H - 25, W, 16, r[1], WOOD, 2).rect(1, H - 14, W - 2, 4, r[3]).rect(2, H - 24, W - 4, 1, r[0]).rect(1, H - 19, W - 2, 1, r[2]);
  MUG(v, 6, H - 30);
  MUG(v, W - 16, H - 28);
  if (W > 40) {
    v.ellipse(cx - 12, H - 26, 25, 12, softInk(RAMP.iron)).ellipse(cx - 11, H - 25, 23, 10, RAMP.iron[1]).ellipse(cx - 8, H - 30, 17, 13, softInk(RAMP.brown)).ellipse(cx - 7, H - 29, 15, 11, RAMP.brown[1]).ellipse(cx - 5, H - 28, 8, 5, RAMP.brown[0]).rect(cx + 7, H - 25, 7, 3, RAMP.bone[0]);
  }
  return done;
}

// The war table: a map of the realm with markers on it.
export function meetingTable({ w, h, seed }) {
  const rand = random(seed), { p, ox, oy, W, H, v, done } = place(w, h, 12);
  const r = RAMP.wood, b = RAMP.bone;
  shadow(p, ox - 2, oy + H - 13, W + 4, 17);
  for (const x of [4, W - 14]) v.box(x, H - 16, 10, 15, r[3], WOOD, 1).rect(x + 2, H - 14, 2, 12, r[1]);
  v.box(0, -6, W, H - 4, r[2], WOOD, 3).rect(2, -5, W - 4, 2, r[0]).rect(1, H - 19, W - 2, 7, r[3]).rect(1, H - 19, W - 2, 1, WOOD);
  const mx = 8, my = -1, mw = W - 16, mh = H - 22;
  v.rect(mx, my, mw, mh, softInk(b)).rect(mx + 1, my + 1, mw - 2, mh - 2, b[1]).rect(mx + 1, my + 1, mw - 2, 1, b[0]);
  for (let y = my + 2; y < my + mh - 2; y++) for (let x = mx + 2; x < mx + mw - 2; x++) {
    const s = stoneAt(x, y, 17, seed % 991);
    if (s.id > 0.62) v.set(x, y, s.edge < 1.4 ? '#6d7f4a' : '#a9b878');
    else if (s.id < 0.28) v.set(x, y, s.edge < 1.4 ? '#5f8fa0' : '#9cc4c8');
    else if (s.edge < 0.7) v.set(x, y, b[2]);
  }
  for (let i = 0; i < Math.max(2, W / 24); i++) {
    const x = mx + between(rand, 6, Math.max(7, mw - 10)), y = my + between(rand, 8, Math.max(9, mh - 4)), t = pick(rand, [RAMP.red, RAMP.blue, RAMP.gold]);
    v.rect(x, y - 9, 1, 10, INK).poly([[x + 1, y - 9], [x + 8, y - 6], [x + 1, y - 3]], t[2]).rect(x + 1, y - 8, 3, 1, t[0]);
  }
  v.rect(W - 10, -12, 4, 9, RAMP.white[1]).rect(W - 9, -14, 2, 3, RAMP.ember[1]);
  return done;
}

export function coffee({ w, h, frame = 0 }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 32);
  const r = RAMP.wood, s = RAMP.iron, cx = w > 1 ? 22 : W >> 1;
  shadow(p, ox - 1, oy + H - 10, W + 2, 13);
  if (w > 1) {
    const x = 44, tw = W - x;
    v.box(x, H - 24, tw, 23, r[2], WOOD, 1).rect(x + 1, H - 23, tw - 2, 6, r[1]).rect(x + 1, H - 23, tw - 2, 1, r[0]).rect(x + 1, H - 17, tw - 2, 1, r[3]);
    if (tw > 24) {
      v.ellipse(x + 4, H - 31, 16, 11, softInk(RAMP.brown)).ellipse(x + 5, H - 30, 14, 9, RAMP.brown[0]).rect(x + 9, H - 28, 1, 4, RAMP.brown[2]).rect(x + 13, H - 28, 1, 4, RAMP.brown[2]);
      v.poly([[x + 24, H - 21], [x + 40, H - 21], [x + 37, H - 30], [x + 28, H - 30]], softInk(RAMP.gold)).poly([[x + 25, H - 22], [x + 38, H - 22], [x + 36, H - 29], [x + 29, H - 29]], RAMP.gold[1]).rect(x + 29, H - 26, 2, 2, RAMP.gold[3]).rect(x + 34, H - 25, 2, 2, RAMP.gold[3]);
    }
  }
  v.line(cx - 17, H - 2, cx - 1, H - 50, WOOD).line(cx - 16, H - 2, cx, H - 50, r[1]).line(cx + 17, H - 2, cx + 1, H - 50, WOOD).line(cx + 16, H - 2, cx, H - 50, r[3]);
  v.rect(cx, H - 48, 1, 16, s[1]);
  flame(v, cx, H - 3, 18, 13, frame);
  v.round(cx - 13, H - 30, 27, 21, softInk(s), 5).round(cx - 12, H - 28, 25, 18, s[3], 5).rect(cx - 10, H - 25, 4, 9, s[2]).rect(cx - 9, H - 24, 1, 6, s[0]);
  v.ellipse(cx - 13, H - 33, 27, 9, softInk(s)).ellipse(cx - 11, H - 32, 23, 6, RAMP.fel[3]).ellipse(cx - 8, H - 31, 12, 3, RAMP.fel[1]);
  v.ellipse(cx - 6 + (frame % 4) * 3, H - 34, 4, 3, RAMP.fel[0]).set(cx + 6 - frame % 4, H - 38 - frame % 4, RAMP.fel[1]);
  return done;
}

export function lamp({ w, h, variant = 'torch', frame = 0 }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 28, 16, 10);
  const cx = W >> 1;
  if (variant === 'brazier') {
    const s = RAMP.iron, edge = softInk(s);
    for (const dx of [-9, 7]) v.line(cx + dx, H - 2, cx + (dx > 0 ? 3 : -3), H - 18, edge).line(cx + dx + 1, H - 2, cx + (dx > 0 ? 4 : -2), H - 18, s[1]);
    flame(v, cx, H - 24, 16, 22, frame);
    v.poly([[cx - 13, H - 27], [cx + 14, H - 27], [cx + 8, H - 16], [cx - 7, H - 16]], edge).poly([[cx - 11, H - 25], [cx + 12, H - 25], [cx + 7, H - 17], [cx - 6, H - 17]], s[2]).rect(cx - 10, H - 25, 7, 3, s[0]).rect(cx - 13, H - 28, 27, 3, edge).rect(cx - 12, H - 27, 25, 1, s[1]);
  } else {
    const r = RAMP.bark;
    v.rect(cx - 3, H - 34, 6, 33, BARK).rect(cx - 2, H - 33, 2, 31, RAMP.wood[1]).rect(cx, H - 33, 1, 31, r[1]).rect(cx + 1, H - 33, 1, 31, r[3]);
    flame(v, cx, H - 36, 11, 18, frame);
    v.box(cx - 6, H - 39, 12, 9, RAMP.iron[2], softInk(RAMP.iron), 1).rect(cx - 5, H - 38, 4, 2, RAMP.iron[0]);
    for (const dx of [-8, 4]) v.ellipse(cx + dx - 1, H - 6, 8, 6, softInk(RAMP.stone)).ellipse(cx + dx, H - 5, 6, 4, RAMP.stone[1]);
  }
  glow(p, ox + cx, oy + H - 5, 29, 13, '#ffc044', 0.26);
  return done;
}

const CLOTH = { red: RAMP.red, teal: RAMP.teal, blue: RAMP.blue, woven: RAMP.bone, purple: RAMP.purple };

// A pelt: a ragged oval with four legs and a short tail, darker along the back.
function hide(v, W, H, seed) {
  const c = [RAMP.brown, RAMP.bark, RAMP.wood][seed % 3], edge = softInk(c), cx = W / 2, cy = H / 2;
  const rx = W * 0.4, ry = H * 0.36, leg = Math.min(W, H) * 0.13;
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => [cx + sx * (W / 2 - leg - 3), cy + sy * (H / 2 - leg - 3)]);
  const body = (x, y, inset) => {
    const turn = Math.atan2(y - cy, x - cx);
    if (Math.hypot((x - cx) / (rx - inset), (y - cy) / (ry - inset)) < 1 + Math.sin(turn * 17 + seed) * 0.03) return true;
    return legs.some(([lx, ly]) => {
      const t = Math.max(0, Math.min(1, ((x - lx) * (cx - lx) + (y - ly) * (cy - ly)) / ((cx - lx) ** 2 + (cy - ly) ** 2)));
      return Math.hypot(x - lx - (cx - lx) * t, y - ly - (cy - ly) * t) < leg - inset;
    });
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!body(x, y, 0)) continue;
    const spine = Math.abs(y - cy) < H * 0.09 + Math.sin(x / 3) * 1.5;
    const tuft = (x * 7 + y * 13 + (x ^ y)) % 23;
    v.set(x, y, !body(x, y, 2) ? edge : !body(x, y, 4) ? c[1] : spine ? c[3] : tuft < 2 ? c[1] : tuft < 4 ? c[3] : c[2]);
  }
}

function rails(v, W, H) {
  const left = (W >> 1) - 11;
  for (let y = 2; y < H - 3; y += 11) v.rect(left - 6, y, 34, 6, BARK).rect(left - 5, y + 1, 32, 2, RAMP.wood[2]).rect(left - 5, y + 3, 32, 2, RAMP.bark[2]);
  for (const x of [left, left + 18]) v.rect(x - 1, 0, 5, H, softInk(RAMP.iron)).rect(x, 0, 2, H, RAMP.iron[0]).rect(x + 2, 0, 1, H, RAMP.iron[2]);
}

function runeRing(v, W, H) {
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 3, a = RAMP.arcane;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), turn = Math.atan2(y - cy, x - cx);
    if (d > R) continue;
    if (d > R - 2 || (d < R * 0.72 && d > R * 0.72 - 2)) v.set(x, y, a[1]);
    else if (d > R * 0.72 && Math.abs(((turn / Math.PI + 1) * 8) % 1 - 0.5) < 0.16) v.set(x, y, a[0]);
    else v.set(x, y, '#51277c60');
  }
  for (let k = 0; k < 5; k++) {
    const at = i => [Math.round(cx + Math.sin(i * Math.PI * 4 / 5) * R * 0.68), Math.round(cy - Math.cos(i * Math.PI * 4 / 5) * R * 0.68)];
    v.line(...at(k), ...at(k + 1), a[1]);
  }
}

export function rug({ w, h, variant = 'woven', seed }) {
  const { W, H, v, done } = place(w, h, 0, 0, 0);
  if (variant === 'hide') hide(v, W, H, seed);
  else if (variant === 'rails') rails(v, W, H);
  else if (variant === 'runes') runeRing(v, W, H);
  else {
    const c = CLOTH[variant] || CLOTH.woven, trim = variant === 'woven' ? RAMP.red : RAMP.gold, edge = softInk(c);
    v.box(2, 2, W - 4, H - 4, c[2], edge, 2).frame(4, 4, W - 8, H - 8, trim[2]).frame(5, 5, W - 10, H - 10, trim[1]).frame(8, 8, W - 16, H - 16, c[3]);
    for (let y = 5; y < H - 4; y += 4) v.rect(0, y, 2, 2, c[1]).rect(W - 2, y, 2, 2, c[1]);
    const cx = W / 2 - 0.5, cy = H / 2 - 0.5;
    for (let y = 14; y < H - 14; y++) for (let x = 14; x < W - 14; x++) {
      const dx = Math.abs(x - cx), dy = Math.abs(y - cy), d = dx + dy, reach = Math.min(W, H) / 2 - 14;
      if (d < reach && d > reach - 3) v.set(x, y, trim[2]);
      else if (d < reach * 0.55) v.set(x, y, d < reach * 0.25 ? trim[1] : c[3]);
      else if ((dx % 18) + (dy % 18) < 3 && d > reach + 4) v.set(x, y, mix(c[2], trim[1], 0.7));
    }
  }
  return done;
}
