import { between, bookRow, flame, glow, pick, random, shadow, sheet, shifted, softInk, stones } from '../brush.js';
import { INK, RAMP } from '../palette.js';
import { mix } from '../pix.js';

// Stores, weapons, workshops and magic.

const place = (w, h, up, side = 4, down = 4) => {
  const s = sheet(w, h, up, side, down);
  return { ...s, v: shifted(s.p, s.ox, s.oy), done: { pix: s.p, ox: s.ox, oy: s.oy } };
};

const WOOD = softInk(RAMP.wood), IRON = softInk(RAMP.iron);

const flask = (v, x, y, r) => v.rect(x + 2, y, 3, 4, '#dcecf0').rect(x + 2, y, 3, 1, RAMP.wood[2]).ellipse(x - 1, y + 3, 9, 9, softInk(r)).ellipse(x, y + 4, 7, 7, r[2]).rect(x + 1, y + 5, 2, 2, r[0]);

function skull(v, x, y) {
  const b = RAMP.bone;
  v.round(x, y, 11, 9, softInk(b), 2).round(x + 1, y + 1, 9, 7, b[1], 2).rect(x + 2, y + 1, 5, 2, b[0]).rect(x + 2, y + 4, 3, 3, INK).rect(x + 7, y + 4, 3, 3, INK).rect(x + 3, y + 8, 6, 3, softInk(b)).rect(x + 4, y + 8, 1, 2, b[1]).rect(x + 6, y + 8, 1, 2, b[1]);
}

// Shelves with tomes, scrolls and potions.
export function bookshelf({ w, h, seed }) {
  const rand = random(seed), { p, ox, oy, W, H, v, done } = place(w, h, 34);
  const r = RAMP.wood, top = H - 62;
  shadow(p, ox - 1, oy + H - 9, W + 3, 12);
  v.box(0, top, W, 60, r[3], WOOD, 1).rect(1, top + 1, W - 2, 4, r[1]).rect(1, top + 1, W - 2, 1, r[0]);
  const tones = [RAMP.red[2], RAMP.blue[2], RAMP.green[3], RAMP.purple[2], RAMP.brown[1], RAMP.gold[3], RAMP.teal[3]];
  for (let row = 0; row < 3; row++) {
    const y = top + 7 + row * 17;
    v.rect(3, y, W - 6, 15, mix(r[4], INK, 0.45));
    for (let x = 4; x < W - 6;) {
      const left = W - 4 - x, kind = rand();
      if (kind < 0.62 || left < 16) {
        const bw = Math.min(left, between(rand, 14, 24));
        bookRow(v, x, y + 2, bw, 13, rand, tones);
        x += bw + 1;
      } else if (kind < 0.8) {
        for (const [dx, dy] of [[0, 9], [6, 9], [3, 4]]) v.ellipse(x + dx, y + dy, 7, 6, softInk(RAMP.bone)).ellipse(x + dx + 1, y + dy + 1, 5, 4, RAMP.bone[1]).set(x + dx + 3, y + dy + 3, RAMP.bone[3]);
        x += 15;
      } else if (kind < 0.92) { flask(v, x + 2, y + 3, pick(rand, [RAMP.red, RAMP.fel, RAMP.frost])); x += 12; } else { skull(v, x + 1, y + 4); x += 14; }
    }
    v.rect(1, y + 15, W - 2, 2, r[1]).rect(1, y + 16, W - 2, 1, r[3]);
  }
  for (const x of [0, W - 4]) v.rect(x, top, 4, 61, WOOD).rect(x + 1, top + 1, 1, 58, r[1]).rect(x + 2, top + 1, 1, 58, r[3]);
  return done;
}

// The quest board.
export function whiteboard({ w, h, seed }) {
  const rand = random(seed), { p, ox, oy, W, H, v, done } = place(w, h, 26);
  const r = RAMP.wood, b = RAMP.bone;
  shadow(p, ox, oy + H - 9, W, 11);
  for (const x of [4, W - 10]) v.rect(x, H - 50, 6, 49, WOOD).rect(x + 1, H - 49, 2, 47, r[1]).rect(x + 3, H - 49, 2, 47, r[3]);
  v.box(0, H - 46, W, 32, r[2], WOOD, 1);
  for (let y = H - 45; y < H - 16; y += 8) v.rect(1, y, W - 2, 1, r[0]).rect(1, y + 7, W - 2, 1, r[4]);
  v.poly([[-3, H - 45], [W / 2, H - 56], [W + 3, H - 45], [W + 3, H - 42], [W / 2, H - 52], [-3, H - 42]], WOOD).poly([[0, H - 45], [W / 2, H - 54], [W, H - 45]], RAMP.red[3]).poly([[4, H - 46], [W / 2, H - 53], [W - 4, H - 46]], RAMP.red[2]);
  for (let x = 4; x < W - 13; x += 14) {
    const y = H - 41 + between(rand, 0, 5), high = between(rand, 15, 19);
    v.rect(x, y, 12, high, softInk(b)).rect(x + 1, y + 1, 10, high - 2, b[0]).rect(x + 1, y + high - 3, 10, 1, b[2]);
    for (let k = 4; k < high - 5; k += 3) v.rect(x + 3, y + k, between(rand, 4, 7), 1, b[3]);
    v.rect(x + 5, y, 2, 2, RAMP.red[2]);
    if (rand() < 0.5) v.ellipse(x + 7, y + high - 6, 4, 4, RAMP.red[2]);
  }
  return done;
}

// Pieces that hang on a wall. The wall is two tiles high and its front starts 26 px below its top edge.
export function painting({ w, h, variant = 'banner', seed }) {
  const { W, H, v, done } = place(w, h, 8, 0, 0);
  const cx = W >> 1, bottom = H - 4;
  if (variant === 'map') {
    const b = RAMP.bone;
    v.rect(2, -5, W - 4, 4, WOOD).rect(3, -4, W - 6, 1, RAMP.wood[1]).rect(2, bottom - 2, W - 4, 4, WOOD).rect(3, bottom - 1, W - 6, 1, RAMP.wood[1]);
    v.rect(5, -1, W - 10, bottom - 1, softInk(b)).rect(6, -1, W - 12, bottom - 1, b[1]);
    for (let y = 1; y < bottom - 4; y++) for (let x = 8; x < W - 8; x++) {
      const land = Math.sin(x / 6 + seed % 5) + Math.cos(y / 4 + x / 11) + Math.sin(x / 15);
      if (land > 0.55) v.set(x, y, land < 0.8 ? b[3] : '#b7b06a');
    }
    for (let x = 12; x < W - 14; x += 5) v.rect(x, 12 + Math.round(Math.sin(x / 7) * 5), 3, 1, RAMP.red[2]);
    const mx = W - 15, my = 8;
    for (let k = -3; k <= 3; k++) v.set(mx + k, my + k, RAMP.red[2]).set(mx + k, my - k, RAMP.red[2]).set(mx + k + 1, my + k, RAMP.red[2]).set(mx + k + 1, my - k, RAMP.red[2]);
    return done;
  }
  if (variant === 'mouth') {
    // The way down into the mountain, with a timber frame around it.
    const wide = Math.min(W - 8, 46), x = cx - (wide >> 1);
    v.round(x + 3, 0, wide - 6, H, '#1f1722', 6).round(x + 8, 7, wide - 16, H - 7, '#2f2024', 5).round(x + 13, 14, wide - 26, H - 14, '#5a3426', 4).round(x + 17, 20, Math.max(2, wide - 34), H - 20, '#94552c', 3);
    for (const px of [x, x + wide - 7]) v.rect(px, -4, 7, H + 4, WOOD).rect(px + 1, -3, 2, H + 2, RAMP.wood[1]).rect(px + 3, -3, 2, H + 2, RAMP.wood[2]).rect(px + 5, -3, 1, H + 2, RAMP.wood[3]);
    v.rect(x - 3, -7, wide + 6, 8, WOOD).rect(x - 2, -6, wide + 4, 2, RAMP.wood[0]).rect(x - 2, -4, wide + 4, 3, RAMP.wood[2]).rect(x - 2, -1, wide + 4, 1, RAMP.wood[3]);
    v.rect(cx - 1, 1, 1, 4, IRON).box(cx - 4, 5, 8, 9, RAMP.gold[1], IRON, 1).rect(cx - 2, 7, 3, 4, RAMP.gold[0]);
    return done;
  }
  if (variant === 'shield') {
    const s = RAMP.iron, t = [RAMP.red, RAMP.blue, RAMP.teal, RAMP.purple][seed % 4];
    for (const d of [-1, 1]) {
      for (let k = 0; k < 3; k++) v.line(cx - d * 16, bottom + (k - 1), cx + d * 14, -4 + k, k === 1 ? RAMP.wood[1] : WOOD);
      v.poly([[cx + d * 9, -7], [cx + d * 20, -4], [cx + d * 18, 7], [cx + d * 11, 3]], IRON).poly([[cx + d * 11, -5], [cx + d * 18, -3], [cx + d * 17, 4], [cx + d * 12, 1]], s[0]);
    }
    v.round(cx - 11, 1, 22, 24, IRON, 5).round(cx - 10, 2, 20, 22, s[1], 5).round(cx - 8, 4, 16, 18, t[2], 4).rect(cx - 7, 5, 5, 14, t[1]).rect(cx - 1, 4, 2, 18, RAMP.gold[1]).rect(cx - 8, 11, 16, 2, RAMP.gold[1]).ellipse(cx - 3, 9, 6, 6, RAMP.gold[2]);
    return done;
  }
  if (variant === 'trophy') {
    const b = RAMP.bone;
    v.box(cx - 13, -2, 26, 26, RAMP.wood[2], WOOD, 4).rect(cx - 10, 0, 20, 1, RAMP.wood[0]);
    for (const d of [-1, 1]) for (let k = 0; k < 15; k++) v.rect(cx + d * (7 + k) - 1, 4 - Math.round(Math.pow(k / 14, 2) * 11), 3, 4 - (k >> 2), k > 10 ? b[0] : b[2]);
    v.round(cx - 8, 1, 16, 14, softInk(b), 3).round(cx - 7, 2, 14, 12, b[1], 3).rect(cx - 5, 3, 6, 3, b[0]).rect(cx - 5, 8, 4, 3, INK).rect(cx + 2, 8, 4, 3, INK).round(cx - 5, 13, 10, 9, softInk(b), 2).round(cx - 4, 13, 8, 8, b[2], 2).rect(cx - 2, 17, 1, 2, INK).rect(cx + 1, 17, 1, 2, INK);
    return done;
  }
  const t = [RAMP.red, RAMP.blue, RAMP.purple, RAMP.green, RAMP.teal][seed % 5], bw = Math.min(W - 10, 30), x = cx - (bw >> 1);
  v.rect(x - 4, -7, bw + 8, 4, WOOD).rect(x - 3, -6, bw + 6, 1, RAMP.wood[0]).ellipse(x - 7, -8, 5, 5, RAMP.gold[2]).ellipse(x + bw + 2, -8, 5, 5, RAMP.gold[2]);
  v.poly([[x, -4], [x + bw, -4], [x + bw, bottom - 7], [cx, bottom], [x, bottom - 7]], softInk(t)).poly([[x + 1, -4], [x + bw - 1, -4], [x + bw - 1, bottom - 8], [cx, bottom - 2], [x + 1, bottom - 8]], t[2]);
  v.rect(x + 2, -3, 3, bottom - 7, t[1]).rect(x + bw - 5, -3, 2, bottom - 7, t[3]).rect(x + 1, -3, bw - 2, 2, RAMP.gold[2]);
  v.ellipse(cx - 6, 4, 12, 12, RAMP.gold[2]).ellipse(cx - 4, 6, 8, 8, t[3]).rect(cx - 1, 2, 2, 17, RAMP.gold[1]);
  return done;
}

// Two lit arrow slits with a torch between them.
export function windowPane({ w, h, seed }) {
  const { W, H, v, done } = place(w, h, 8, 0, 0);
  const slit = x => v.round(x - 6, -4, 13, 30, '#2b2230', 4).round(x - 4, -2, 9, 26, '#5a3426', 3).round(x - 3, 0, 7, 23, RAMP.ember[1], 3).rect(x - 3, 0, 7, 5, RAMP.ember[2]).rect(x, -2, 1, 26, '#2b2230').rect(x - 4, 11, 9, 1, '#2b2230').rect(x - 6, 26, 13, 3, '#9a9088').rect(x - 6, 28, 13, 1, '#544c4a');
  if (W < 60) slit(W >> 1);
  else {
    slit(Math.round(W * 0.2));
    slit(Math.round(W * 0.8));
    const cx = W >> 1;
    v.ellipse(cx - 13, -8, 26, 26, '#ffc04428').ellipse(cx - 8, -6, 16, 18, '#ffc04440');
    flame(v, cx, 8, 9, 13, seed % 5);
    v.rect(cx - 4, 8, 8, 3, IRON).rect(cx - 2, 10, 4, 12, WOOD).rect(cx - 1, 10, 1, 11, RAMP.wood[1]).rect(cx - 4, 17, 8, 3, IRON);
  }
  return done;
}

export function waterCooler({ w, h }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 12);
  const cx = W >> 1, r = RAMP.wood, i = RAMP.iron;
  shadow(p, ox + cx - 14, oy + H - 10, 30, 12);
  v.box(cx - 13, H - 34, 27, 33, r[2], WOOD, 4);
  for (let x = cx - 11; x < cx + 13; x += 6) v.rect(x, H - 30, 2, 27, r[1]).rect(x + 5, H - 30, 1, 27, r[4]);
  for (const y of [H - 25, H - 9]) v.rect(cx - 13, y, 27, 3, IRON).rect(cx - 12, y, 25, 1, i[1]);
  v.ellipse(cx - 13, H - 38, 27, 12, WOOD).ellipse(cx - 12, H - 37, 25, 10, r[1]).ellipse(cx - 10, H - 36, 21, 8, RAMP.sky[3]).ellipse(cx - 9, H - 35, 14, 5, RAMP.sky[2]).rect(cx - 6, H - 34, 5, 1, RAMP.sky[0]);
  v.line(cx + 3, H - 33, cx + 11, H - 43, WOOD).line(cx + 4, H - 33, cx + 12, H - 43, r[0]);
  return done;
}

export function cabinet({ w, h, variant = 'chest' }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 26);
  shadow(p, ox, oy + H - 9, W + 1, 12);
  if (variant === 'rack') {
    const r = RAMP.wood, i = RAMP.iron;
    v.box(1, H - 14, W - 2, 13, r[2], WOOD, 1).rect(2, H - 13, W - 4, 2, r[0]);
    for (const x of [1, W - 6]) v.rect(x, H - 42, 5, 41, WOOD).rect(x + 1, H - 41, 2, 39, r[1]);
    v.rect(1, H - 38, W - 2, 4, WOOD).rect(2, H - 37, W - 4, 1, r[0]);
    for (let x = 11, n = 0; x < W - 9; x += 12, n++) {
      if (n % 3 === 0) v.rect(x - 2, H - 53, 6, 34, IRON).rect(x - 1, H - 52, 2, 32, i[0]).rect(x + 1, H - 52, 2, 32, i[2]).rect(x - 5, H - 21, 12, 4, softInk(RAMP.gold)).rect(x - 4, H - 20, 10, 2, RAMP.gold[1]).rect(x, H - 17, 2, 8, RAMP.brown[1]);
      else if (n % 3 === 1) v.rect(x, H - 50, 3, 42, WOOD).rect(x + 1, H - 50, 1, 41, r[0]).poly([[x + 2, H - 52], [x + 11, H - 55], [x + 12, H - 38], [x + 2, H - 42]], IRON).poly([[x + 3, H - 50], [x + 10, H - 53], [x + 10, H - 41], [x + 3, H - 44]], i[1]);
      else v.rect(x, H - 52, 3, 44, WOOD).rect(x + 1, H - 52, 1, 43, r[0]).poly([[x + 1, H - 62], [x + 6, H - 52], [x + 1, H - 48], [x - 4, H - 52]], IRON).poly([[x + 1, H - 60], [x + 4, H - 52], [x + 1, H - 50], [x - 2, H - 52]], i[0]);
    }
    return done;
  }
  const wide = Math.min(W, 44), x = (W - wide) >> 1, r = RAMP.wood, g = RAMP.gold;
  v.box(x, H - 21, wide, 20, r[2], WOOD, 1).rect(x + 1, H - 20, wide - 2, 2, r[3]).rect(x + 1, H - 6, wide - 2, 3, r[3]);
  v.round(x - 1, H - 36, wide + 2, 17, WOOD, 5).round(x, H - 35, wide, 15, r[1], 5).rect(x + 4, H - 35, wide - 8, 2, r[0]).rect(x, H - 24, wide, 3, r[3]);
  for (const bx of [x + 2, x + wide - 7]) v.rect(bx, H - 35, 5, 33, softInk(g)).rect(bx + 1, H - 34, 2, 31, g[1]).rect(bx + 3, H - 34, 1, 31, g[3]);
  v.box((W >> 1) - 5, H - 26, 10, 11, g[1], softInk(g), 1).rect((W >> 1) - 1, H - 22, 2, 4, INK);
  return done;
}

// The training ring with a straw dummy.
export function pingpong({ w, h }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 26);
  const cx = W >> 1, r = RAMP.wood;
  v.round(0, 0, W, H, '#7c5a38', 7).round(2, 2, W - 4, H - 4, '#c39a5c', 6);
  for (let i = 0; i < W * H / 60; i++) v.rect(4 + (i * 37) % (W - 9), 4 + (i * 53) % (H - 9), 3, 1, i % 2 ? '#ab8248' : '#d9b273');
  const post = (x, y) => v.rect(x, y - 13, 5, 16, WOOD).rect(x + 1, y - 12, 2, 14, r[1]).rect(x + 3, y - 12, 1, 14, r[3]);
  v.rect(3, -5, W - 6, 2, RAMP.bone[1]).rect(3, -4, W - 6, 1, RAMP.bone[3]);
  post(0, 4); post(W - 5, 4);
  const fy = Math.min(H - 14, Math.round(H * 0.55));
  shadow(p, ox + cx - 13, oy + fy - 2, 27, 10);
  v.rect(cx - 2, fy - 12, 5, 16, WOOD).rect(cx - 1, fy - 12, 2, 15, r[1]);
  v.rect(cx - 18, fy - 32, 37, 5, WOOD).rect(cx - 17, fy - 31, 35, 2, r[0]);
  v.box(cx - 9, fy - 35, 19, 25, '#dcb25c', softInk(RAMP.brown), 3).rect(cx - 7, fy - 33, 4, 20, '#f0cf82').rect(cx - 9, fy - 17, 19, 3, RAMP.brown[2]);
  v.ellipse(cx - 6, fy - 32, 13, 13, RAMP.red[2]).ellipse(cx - 4, fy - 30, 9, 9, RAMP.white[1]).ellipse(cx - 2, fy - 28, 5, 5, RAMP.red[2]);
  v.box(cx - 7, fy - 49, 15, 15, '#dcb25c', softInk(RAMP.brown), 4).rect(cx - 5, fy - 47, 4, 4, '#f0cf82').rect(cx - 7, fy - 38, 15, 2, RAMP.brown[2]).rect(cx - 4, fy - 43, 2, 3, INK).rect(cx + 3, fy - 43, 2, 3, INK);
  v.rect(3, H - 10, W - 6, 2, RAMP.bone[1]).rect(3, H - 9, W - 6, 1, RAMP.bone[3]);
  post(0, H - 3); post(W - 5, H - 3);
  return done;
}

// A smelting furnace.
export function serverRack({ w, h, seed, frame = 0 }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 40, 6);
  const s = RAMP.stone, cx = W >> 1;
  shadow(p, ox - 3, oy + H - 9, W + 6, 12);
  stones(v, 1, H - 44, W - 2, 43, s, seed % 991, { size: 10, inside: (x, y) => y > H - 44 + Math.pow(Math.abs(x + 0.5 - cx) / (W / 2 - 1), 4) * 12 });
  stones(v, cx - 7, H - 66, 14, 24, s, seed % 877, { size: 8 });
  p.outline(softInk(s));
  v.rect(cx - 9, H - 68, 18, 5, softInk(s)).rect(cx - 8, H - 67, 16, 2, s[0]).rect(cx - 8, H - 65, 16, 1, s[2]);
  v.round(cx - 10, H - 27, 20, 23, '#241b26', 7).round(cx - 8, H - 25, 16, 20, RAMP.ember[4], 6);
  flame(v, cx, H - 7, 14, 16, frame);
  for (const dx of [-7, -2, 3]) v.rect(cx + dx, H - 27, 2, 8, '#241b26');
  v.rect(cx - 12, H - 6, 24, 5, IRON).rect(cx - 11, H - 5, 22, 1, RAMP.iron[1]);
  for (let k = 0; k < 3; k++) v.ellipse(cx - 4 + Math.round(Math.sin(k + frame) * 3), H - 74 - k * 3 + (frame % 3), 7 - k, 5 - k, '#b9b4a680');
  glow(p, ox + cx, oy + H - 3, 26, 11, '#f8822a', 0.32);
  return done;
}

const TARP = { blue: RAMP.blue, teal: RAMP.teal, orange: RAMP.orange, red: RAMP.red };

export function crate({ w = 1, h = 1 }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 10);
  shadow(p, ox, oy + H - 9, W, 11);
  box(v, 2, H - 32, Math.min(W - 4, 30), 31);
  return done;
}

function box(v, x, y, w, h) {
  const r = RAMP.wood;
  v.box(x, y, w, h, r[2], WOOD, 1).rect(x + 1, y + 1, w - 2, 7, r[1]).rect(x + 1, y + 1, w - 2, 1, r[0]).rect(x + 1, y + 8, w - 2, 1, WOOD);
  v.line(x + 3, y + h - 4, x + w - 4, y + 10, r[3]).line(x + 3, y + h - 5, x + w - 5, y + 10, r[0]);
  v.frame(x + 1, y + 9, w - 2, h - 10, r[1]).rect(x + 1, y + h - 2, w - 2, 1, r[3]).set(x + 2, y + 10, RAMP.iron[0]).set(x + w - 3, y + 10, RAMP.iron[0]);
}

// A supply wagon under a tarp in the colours of its owner.
export function container({ w, h, variant = 'red' }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 12);
  const t = TARP[variant] || TARP.red, r = RAMP.wood;
  shadow(p, ox - 2, oy + H - 11, W + 5, 14);
  v.box(1, H - 28, W - 2, 18, r[2], WOOD, 1);
  for (let y = H - 27; y < H - 11; y += 6) v.rect(2, y, W - 4, 1, r[0]).rect(2, y + 5, W - 4, 1, r[4]);
  const top = Math.min(-8, H - 60);
  v.round(0, top, W, H - 26 - top, softInk(t), 7).round(1, top + 1, W - 2, H - 28 - top, t[2], 7);
  const ribs = Math.max(2, Math.round(W / 24));
  for (let i = 0; i < ribs; i++) {
    const x = Math.round(3 + i * (W - 6) / ribs), rw = Math.round((W - 6) / ribs);
    v.rect(x + 1, top + 5, Math.round(rw * 0.35), H - 34 - top, t[1]).rect(x + rw - 3, top + 4, 2, H - 32 - top, t[3]);
  }
  v.rect(6, top + 2, W - 12, 2, t[0]).rect(1, H - 30, W - 2, 3, t[3]);
  for (let x = 3; x < W - 4; x += 7) v.rect(x, H - 28, 3, 3, RAMP.gold[2]);
  for (const x of W > 40 ? [6, W - 25] : [(W >> 1) - 9]) v.ellipse(x, H - 19, 19, 19, WOOD).ellipse(x + 2, H - 17, 15, 15, r[1]).ellipse(x + 4, H - 15, 11, 11, RAMP.bark[3]).rect(x + 8, H - 17, 3, 15, r[1]).rect(x + 2, H - 11, 15, 3, r[1]).ellipse(x + 7, H - 12, 5, 5, RAMP.iron[1]);
  return done;
}

const TURN = 8;

// A portal between two horned pillars, or a spyglass on its stand.
export function globe({ w, h, variant = 'portal', seed, frame = 0 }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 44, 8, 6);
  const cx = W >> 1;
  if (variant === 'spyglass') {
    const g = RAMP.gold, edge = softInk(g);
    shadow(p, ox + cx - 13, oy + H - 9, 27, 10);
    for (const dx of [-11, 0, 10]) v.line(cx, H - 24, cx + dx, H - 2, WOOD).line(cx + 1, H - 24, cx + dx + 1, H - 2, RAMP.wood[1]);
    for (let k = 0; k < 9; k++) v.line(cx - 12, H - 20 + k, cx + 15, H - 45 + k, k === 0 || k === 8 ? edge : k < 3 ? g[0] : k < 6 ? g[1] : g[3]);
    v.poly([[cx + 10, H - 46], [cx + 18, H - 50], [cx + 21, H - 38], [cx + 13, H - 34]], edge).poly([[cx + 12, H - 45], [cx + 17, H - 48], [cx + 19, H - 39], [cx + 14, H - 36]], RAMP.sky[1]).rect(cx - 15, H - 22, 5, 8, edge).ellipse(cx - 3, H - 28, 7, 7, edge).ellipse(cx - 2, H - 27, 5, 5, RAMP.iron[1]);
    return done;
  }
  const a = RAMP.arcane, s = RAMP.slate, R = Math.min(W / 2 - 6, 24), high = 27, cy = H - 32;
  for (let y = -high; y <= high; y++) for (let x = -Math.ceil(R); x <= R; x++) {
    const d = Math.hypot(x / R, y / high);
    if (d > 1) continue;
    const swirl = Math.sin(d * 7 - Math.atan2(y / high, x / R) * 2 - frame * Math.PI * 2 / TURN);
    v.set(cx + x, cy + y, d > 0.93 ? a[0] : d < 0.2 ? '#ffffff' : swirl > 0.6 ? a[0] : swirl > 0.05 ? a[1] : swirl > -0.55 ? a[2] : a[3]);
  }
  for (const d of [-1, 1]) {
    const x = d < 0 ? cx - Math.ceil(R) - 8 : cx + Math.ceil(R) - 3;
    stones(v, x, H - 52, 11, 50, s, (seed + d + 9) % 991, { size: 10 });
    v.frame(x - 1, H - 53, 13, 52, softInk(s)).rect(x - 2, H - 56, 15, 6, softInk(s)).rect(x - 1, H - 55, 13, 3, s[0]).rect(x + 4, H - 40, 3, 6, a[1]).rect(x + 4, H - 28, 3, 6, a[1]);
    for (let k = 0; k < 13; k++) v.rect(x + 4 - d * Math.round(Math.pow(k / 12, 2) * 7), H - 57 - k, 5 - (k >> 2), 1, k > 9 ? RAMP.bone[0] : RAMP.bone[2]);
  }
  v.box(cx - Math.ceil(R) - 9, H - 7, Math.ceil(R) * 2 + 18, 7, s[1], softInk(s), 1).rect(cx - Math.ceil(R) - 7, H - 6, Math.ceil(R) * 2 + 14, 1, s[0]);
  glow(p, ox + cx, oy + H - 2, W * 0.6, 14, '#b063e4', 0.34);
  return done;
}
export const PORTAL_FRAMES = TURN;

// An alchemist's table: a tank of glowing brew, tubes and flasks.
export function aquarium({ w, h, frame = 0 }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 28);
  const r = RAMP.wood, f = RAMP.fel;
  shadow(p, ox, oy + H - 9, W, 12);
  v.box(0, H - 20, W, 19, r[2], WOOD, 1).rect(1, H - 19, W - 2, 6, r[1]).rect(1, H - 19, W - 2, 1, r[0]).rect(1, H - 13, W - 2, 1, r[4]);
  for (const x of [3, W - 9]) v.rect(x, H - 12, 6, 11, r[3]);
  const cx = Math.min(W >> 1, W - 26 > 0 ? 18 : W >> 1);
  v.round(cx - 12, H - 47, 25, 31, IRON, 6).round(cx - 11, H - 46, 23, 29, '#cfeee0', 6).round(cx - 10, H - 38, 21, 20, f[2], 5).rect(cx - 9, H - 38, 19, 3, f[0]).rect(cx - 8, H - 34, 3, 12, f[1]);
  for (let k = 0; k < 4; k++) v.rect(cx - 5 + k * 4, H - 22 - ((k * 7 + frame * 5) % 14), 2, 2, f[0]);
  v.rect(cx - 7, H - 51, 15, 5, IRON).rect(cx - 6, H - 50, 13, 2, RAMP.iron[1]);
  if (W > 40) {
    v.rect(cx + 7, H - 50, 22, 3, '#8fa8b0').rect(cx + 27, H - 49, 3, 14, '#8fa8b0').rect(cx + 7, H - 50, 22, 1, '#e8f6fa');
    flask(v, cx + 24, H - 34, RAMP.red);
    flask(v, W - 14, H - 32, RAMP.frost);
  }
  return done;
}

export function sign({ w, h }) {
  const { p, ox, oy, W, H, v, done } = place(w, h, 16);
  const cx = W >> 1, r = RAMP.wood;
  shadow(p, ox + cx - 9, oy + H - 8, 20, 9);
  v.rect(cx - 3, H - 44, 6, 43, WOOD).rect(cx - 2, H - 43, 2, 41, r[1]).rect(cx, H - 43, 2, 41, r[3]);
  const board = (y, d) => v.poly([[cx - d * 13, y], [cx + d * 11, y], [cx + d * 16, y + 5], [cx + d * 11, y + 11], [cx - d * 13, y + 11]], WOOD).poly([[cx - d * 12, y + 1], [cx + d * 10, y + 1], [cx + d * 14, y + 5], [cx + d * 10, y + 10], [cx - d * 12, y + 10]], r[1]).rect(cx - 8, y + 3, 15, 1, r[4]).rect(cx - 6, y + 6, 11, 1, r[4]);
  board(H - 40, 1);
  board(H - 26, -1);
  return done;
}
