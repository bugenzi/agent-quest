import { Pix } from '../pix.js';
import { INK, RAMP } from '../palette.js';
import { between, glow, leaf, pick, puff, random, shadow, shard, sheet, softInk } from '../brush.js';

const CRYSTALS = { crystal: [RAMP.arcane, '#b063e4'], icicle: [RAMP.frost, '#86cbe6'], cinder: [RAMP.ember, '#f8822a'] };

export function plant({ w, h, variant, seed }) {
  const rand = random(seed);
  const { p, ox, oy, W, H } = sheet(w, h, 34, 6);
  const cx = ox + (W >> 1), by = oy + H - 4;
  if (variant === 'shrub' || variant === 'wildflowers') return garden(p, ox, oy, cx, by, variant, rand);
  if (CRYSTALS[variant]) {
    const [ramp, light] = CRYSTALS[variant];
    for (const [dx, tall, lean] of [[-7, 19, -5], [7, 23, 5], [0, 33, 1]]) shard(p, cx + dx, by - 2, 10, tall + between(rand, -4, 3), lean, ramp);
    for (const dx of [-11, -4, 4]) boulder(p, cx + dx, by - 6, 9, 7);
    glow(p, cx, by - 2, 19, 9, light, 0.34);
    return { pix: p, ox, oy };
  }
  shadow(p, cx - 13, by - 6, 27, 10);
  if (variant === 'cactus') {
    const r = RAMP.pine, e = softInk(r);
    p.box(cx - 5, by - 34, 11, 35, r[1], e, 4).box(cx - 13, by - 27, 7, 13, r[1], e, 2).rect(cx - 8, by - 18, 4, 4, r[2]).box(cx + 6, by - 31, 7, 14, r[1], e, 2).rect(cx + 5, by - 21, 4, 4, r[2]);
    p.rect(cx - 3, by - 31, 1, 29, r[0]).rect(cx, by - 32, 1, 31, r[3]).rect(cx + 3, by - 31, 1, 29, r[3]).rect(cx - 11, by - 25, 1, 8, r[0]).rect(cx + 8, by - 29, 1, 9, r[0]);
    for (let i = 0; i < 10; i++) p.set(cx - 4 + between(rand, 0, 8), by - 30 + between(rand, 0, 26), RAMP.bone[0]);
    p.ellipse(cx - 3, by - 38, 7, 6, RAMP.red[1]).rect(cx - 1, by - 38, 3, 2, RAMP.red[0]);
  } else if (variant === 'mushroom') {
    const caps = pick(rand, [RAMP.red, RAMP.teal, RAMP.arcane]), b = RAMP.bone, e = softInk(caps);
    for (const [dx, tall, wide] of [[-8, 13, 15], [8, 17, 17], [-1, 27, 23]]) {
      const x = cx + dx, y = by - tall;
      p.rect(x - 3, y, 7, tall + 1, softInk(b)).rect(x - 2, y, 3, tall, b[0]).rect(x + 1, y, 2, tall, b[2]);
      p.ellipse(x - (wide >> 1), y - (wide >> 1), wide, Math.round(wide * 0.72), e).ellipse(x - (wide >> 1) + 1, y - (wide >> 1) + 1, wide - 2, Math.round(wide * 0.72) - 3, caps[2]).ellipse(x - (wide >> 1) + 3, y - (wide >> 1) + 1, wide >> 1, Math.round(wide * 0.3), caps[1]);
      for (const [sx, sy] of [[-0.24, -0.2], [0.18, -0.28], [0.02, 0]]) p.rect(Math.round(x + sx * wide), Math.round(y - 1 + sy * wide), 3, 2, b[0]);
    }
    if (caps !== RAMP.red) glow(p, cx, by - 2, 17, 8, caps[1], 0.26);
  } else if (variant === 'skulls') {
    const b = RAMP.bone, e = softInk(b), bone = (x, y, w2) => p.rect(x, y, w2, 3, e).rect(x + 1, y + 1, w2 - 2, 1, b[0]).rect(x - 1, y - 1, 3, 5, e).rect(x + w2 - 2, y - 1, 3, 5, e);
    bone(cx - 13, by - 3, 18);
    bone(cx - 2, by - 6, 15);
    for (const [x, y] of [[cx - 12, by - 15], [cx + 1, by - 17], [cx - 6, by - 26]]) {
      p.round(x, y, 13, 11, e, 3).round(x + 1, y + 1, 11, 9, b[1], 3).rect(x + 3, y + 1, 6, 2, b[0]).rect(x + 2, y + 5, 3, 3, INK).rect(x + 8, y + 5, 3, 3, INK).rect(x + 4, y + 10, 6, 3, e).rect(x + 5, y + 10, 1, 2, b[1]).rect(x + 7, y + 10, 1, 2, b[1]);
    }
  } else if (variant === 'flower') {
    const petals = pick(rand, [RAMP.arcane, RAMP.yellow, RAMP.red, RAMP.frost]);
    for (let i = 0; i < 9; i++) leaf(p, cx, by, cx + between(rand, -12, 12), by - between(rand, 9, 19), 6, RAMP.leaf);
    [[-8, -21], [7, -23], [0, -29], [-3, -16], [10, -15]].forEach(([dx, dy]) => {
      p.line(cx, by - 1, cx + dx, by + dy, RAMP.leaf[4]);
      p.art(cx + dx - 3, by + dy - 3, ['..aa...', '.abba..', 'abccba.', 'abcdba.', '.abba..', '..ee...'], { a: petals[3], b: petals[1], c: petals[0], d: RAMP.gold[2], e: petals[4] });
    });
  } else if (variant === 'fern') {
    const tones = pick(rand, [RAMP.leaf, RAMP.pine]), lower = [tones[1], tones[2], tones[3], tones[4]];
    const fan = [[-18, -9, 9], [18, -10, 9], [-15, -21, 9], [16, -22, 9], [-7, -30, 8], [8, -29, 8], [0, -24, 8], [-11, -4, 7], [11, -4, 7]];
    fan.forEach(([dx, dy, size], i) => {
      const one = new Pix(p.w, p.h);
      leaf(one, cx + Math.round(dx * 0.1), by, cx + dx + between(rand, -1, 1), by + dy + between(rand, -2, 1), size, i % 3 === 1 ? lower : tones);
      p.blit(one.outline(softInk(tones)), 0, 0);
    });
  } else {
    puff(p, cx - 5, by - 8, 10, 9, RAMP.leaf, rand);
    puff(p, cx + 6, by - 9, 9, 9, RAMP.leaf, rand);
    puff(p, cx, by - 16, 10, 9, RAMP.leaf, rand);
    if (rand() < 0.5) for (let i = 0; i < 6; i++) p.rect(cx - 9 + between(rand, 0, 18), by - 5 - between(rand, 0, 14), 2, 2, RAMP.red[1]);
  }
  return { pix: p, ox, oy };
}

// Plants that grow in the ground, for the park.
function garden(p, ox, oy, cx, by, variant, rand) {
  p.behind(() => p.ellipse(cx - 14, by - 6, 29, 11, '#1c2a1650'));
  if (variant === 'shrub') {
    const r = rand() < 0.5 ? RAMP.leaf : RAMP.pine;
    puff(p, cx - 6, by - 8, 9, 8, r, rand);
    puff(p, cx + 6, by - 8, 10, 9, r, rand);
    puff(p, cx, by - 13, 10, 9, r, rand);
    if (rand() < 0.6) for (let i = 0; i < 6; i++) p.rect(cx - 9 + between(rand, 0, 18), by - 5 - between(rand, 0, 13), 2, 2, RAMP.red[1]);
    return { pix: p, ox, oy };
  }
  for (let i = 0; i < 10; i++) leaf(p, cx - 9 + i * 2, by, cx - 13 + i * 3, by - between(rand, 5, 11), 3, RAMP.leaf, { rib: false });
  for (let i = 0; i < 6; i++) {
    const r = pick(rand, [RAMP.pink, RAMP.yellow, RAMP.white, RAMP.purple]), x = cx - 12 + i * 5, y = by - between(rand, 7, 15);
    p.rect(x, y, 1, by - y, RAMP.leaf[3]);
    p.art(x - 2, y - 2, ['.aba.', 'abcba', 'bcdcb', 'abcba', '.aba.'], { a: r[3], b: r[1], c: r[0], d: RAMP.orange[1] });
  }
  return { pix: p, ox, oy };
}

const CROWN = { oak: RAMP.leaf, autumn: RAMP.autumn };

export function tree({ w, h, variant, seed }) {
  const rand = random(seed);
  const side = Math.max(4, Math.round((92 - w * 32) / 2)), up = Math.max(8, 104 - h * 32);
  const { p, ox, oy, W, H } = sheet(w, h, up, side, 8);
  const cx = ox + (W >> 1), by = oy + H - 3;
  const pine = variant === 'pine', dead = variant === 'dead';
  p.behind(() => p.ellipse(cx - 19, by - 8, 40, 14, '#1c2a1650'));
  const bark = dead ? RAMP.dead : RAMP.bark;
  const trunk = pine ? 9 : 12, high = pine ? 16 : 46;
  for (let j = 0; j < high; j++) {
    const flare = j < 4 ? 4 - j : 0, tw = trunk + flare;
    p.rect(cx - (tw >> 1), by - j, tw, 1, bark[2]).rect(cx - (tw >> 1), by - j, 3, 1, bark[1]).rect(cx - (tw >> 1) + tw - 3, by - j, 3, 1, bark[3]);
    p.set(cx - (tw >> 1) - 1, by - j, softInk(bark)).set(cx - (tw >> 1) + tw, by - j, softInk(bark));
  }
  p.rect(cx - (trunk >> 1) - 1, by + 1, trunk + 4, 1, softInk(bark));
  for (let i = 0; i < 5; i++) p.rect(cx - 3 + between(rand, 0, 4), by - 4 - i * 5, 3, 1, bark[4]);
  if (pine) layeredPine(p, cx, by - 12, rand);
  else if (dead) bareBranches(p, cx, by, rand);
  else {
    // Four crowns, from a small round one to a wide one, mirrored at random.
    const r = CROWN[variant] || CROWN.oak, s = rand() < 0.5 ? -1 : 1;
    const crowns = [
      [[20, -50, 21, 18], [-20, -52, 22, 19], [1, -72, 27, 22], [3, -44, 23, 16]],
      [[17, -44, 18, 15], [-15, -46, 18, 16], [0, -60, 23, 19]],
      [[-22, -44, 20, 16], [22, -50, 20, 17], [-9, -64, 22, 19], [14, -70, 19, 16], [2, -46, 22, 15]],
      [[0, -52, 26, 24], [-13, -40, 17, 13], [14, -42, 16, 13]],
    ];
    p.line(cx - 3, by - 28, cx - 14, by - 42, bark[3]).line(cx + 3, by - 28, cx + 14, by - 40, bark[3]);
    pick(rand, crowns).forEach(([dx, dy, rx, ry]) => puff(p, cx + dx * s, by + dy, rx, ry, r, rand));
    if (variant === 'autumn') for (let i = 0; i < 7; i++) {
      const x = cx + between(rand, -26, 26), gy = by + between(rand, -4, 4);
      p.set(x, gy, r[1]).set(x + 1, gy, r[2]);
    }
  }
  return { pix: p, ox, oy };
}

function bareBranches(p, cx, by, rand) {
  const r = RAMP.dead, edge = softInk(r);
  const branch = (x, y, angle, len, thick) => {
    const x1 = x + Math.cos(angle) * len, y1 = y - Math.sin(angle) * len, steps = Math.ceil(len);
    for (const [grow, tone] of [[1, edge], [0, null]]) for (let i = 0; i <= steps; i++) {
      const t = i / steps, half = Math.max(0.6, thick * (1 - t * 0.55) / 2) + grow;
      for (let k = -Math.round(half); k <= Math.round(half); k++) p.set(Math.round(x + (x1 - x) * t + k), Math.round(y + (y1 - y) * t), tone ?? (k < 0 ? r[1] : k > half * 0.4 ? r[3] : r[2]));
    }
    if (len < 11) return;
    for (const turn of [between(rand, 24, 42) / 60, -between(rand, 24, 42) / 60]) branch(x1, y1, angle + turn, len * between(rand, 60, 74) / 100, thick * 0.6);
  };
  branch(cx, by - 44, 1.57 + between(rand, -12, 12) / 60, 17, 8);
  branch(cx + 2, by - 34, 0.6, 15, 5);
  branch(cx - 2, by - 38, 2.6, 15, 5);
}

function layeredPine(p, cx, base, rand) {
  const r = RAMP.pine;
  const tiers = rand() < 0.4 ? [[25, 24], [20, 21], [14, 19]] : [[31, 28], [26, 25], [20, 22], [13, 20]];
  let bottom = base;
  tiers.forEach(([half, tall], t) => {
    for (let j = 0; j < tall; j++) {
      const reach = half * Math.pow(j / tall, 0.85) + 1;
      const y = bottom - tall + j;
      for (let x = -Math.ceil(reach); x <= reach; x++) {
        const tooth = Math.abs(((x + 60 + t * 3) % 8) - 4);
        if (j > tall - 5 && tooth > tall - j) continue;
        const v = j / tall + x / half * 0.28 + (tooth / 4) * 0.22;
        const rim = Math.abs(x) > reach - 1.4 || (j > tall - 6 && tooth + 1.2 > tall - j);
        p.set(cx + x, y, rim ? r[4] : v < 0.42 ? r[0] : v < 0.78 ? r[1] : v < 1.02 ? r[2] : r[3]);
      }
    }
    for (let i = 0; i < half / 3; i++) {
      const x = cx + between(rand, -half * 0.5, half * 0.35), y = bottom - between(rand, 7, tall * 0.55);
      if (p.has(x, y) && p.has(x + 2, y + 1)) p.set(x, y, r[0]).set(x + 1, y + 1, r[0]).set(x + 2, y, r[0]);
    }
    bottom -= tall - 12;
  });
  p.rect(cx - 1, bottom - 13, 3, 3, r[0]);
}

export function rock({ w, h, seed }) {
  const rand = random(seed);
  const { p, ox, oy, W, H } = sheet(w, h, 4);
  const count = w * h > 1 ? 3 + w : 2;
  shadow(p, 2, oy + H - 12, W - 3, 12);
  for (let i = 0; i < count; i++) {
    const rw = between(rand, 14, 20) + (w > 1 ? 4 : 0), rh = Math.round(rw * 0.75);
    boulder(p, Math.min(W - rw - 1, 1 + Math.round(i * (W - rw - 2) / Math.max(1, count - 1))), oy + H - 4 - rh - (i % 2) * between(rand, 0, 6), rw, rh);
  }
  return { pix: p, ox, oy };
}

export function boulder(p, x, y, w, h) {
  const r = RAMP.stone;
  p.ellipse(x, y, w, h, softInk(r)).ellipse(x + 1, y + 1, w - 2, h - 2, r[3]).ellipse(x + 1, y + 1, w - 3, h - 4, r[2]).ellipse(x + 2, y + 1, Math.round(w * 0.6), Math.round(h * 0.5), r[1]).rect(x + (w >> 2) + 1, y + 2, Math.max(2, w >> 2), 1, r[0]);
}

// Round-cornered water with a stone rim, koi and lily pads. Baked into the ground.
export function pond({ w, h, seed, frame = 0 }) {
  const rand = random(seed);
  const { p, ox, oy, W, H } = sheet(w, h, 6, 4, 6);
  const c = ['#a8dcea', '#5aa4c4', '#3f86ac', '#33709a', '#27587e'];
  const wet = (x, y, pad) => {
    const dx = Math.abs((x + 0.5 - ox) / W * 2 - 1) * (1 + pad / W), dy = Math.abs((y + 0.5 - oy) / H * 2 - 1) * (1 + pad / H);
    return Math.pow(dx, 3.2) + Math.pow(dy, 3.2) + Math.sin(x / 9 + seed % 7) * 0.05 + Math.cos(y / 11) * 0.05 < 0.86;
  };
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (!wet(x, y, 0)) continue;
    const deep = wet(x, y - 8, 24) && wet(x, y, 34);
    p.set(x, y, !wet(x, y - 5, 0) ? c[4] : deep ? c[2] : c[1]);
  }
  for (let i = 0; i < W * H / 420; i++) {
    const x = between(rand, ox + 10, ox + W - 22), y = between(rand, oy + 10, oy + H - 10) + (frame + i) % 2;
    if (wet(x, y, 20) && wet(x + 8, y, 20)) p.rect(x, y, between(rand, 4, 9), 1, i % 3 ? c[1] : c[0]);
  }
  for (let i = 0; i < Math.max(2, W * H / 4200); i++) {
    const x = between(rand, ox + 16, ox + W - 28), y = between(rand, oy + 14, oy + H - 20), tone = i % 2 ? RAMP.orange : RAMP.red;
    if (!wet(x, y, 40) || !wet(x + 12, y + 5, 40)) continue;
    p.rect(x + 1, y + 4, 10, 2, '#27587e80');
    p.art(x + frame % 2, y, ['..aaa...b', '.aacaa.bb', 'aaaaacab.', '.adaaa.bb', '..aaa...b'], { a: tone[1], b: tone[2], c: '#ffffff', d: INK });
  }
  for (let i = 0; i < Math.max(2, W * H / 3200); i++) {
    const x = between(rand, ox + 12, ox + W - 26), y = between(rand, oy + 12, oy + H - 18);
    if (!wet(x, y, 36) || !wet(x + 12, y + 7, 36)) continue;
    p.ellipse(x, y + 1, 12, 8, '#27587e').ellipse(x, y, 12, 8, RAMP.leaf[3]).ellipse(x + 1, y, 10, 6, RAMP.leaf[1]).line(x + 6, y + 3, x + 10, y + 1, RAMP.leaf[3]);
    if (i % 2) p.art(x + 2, y - 3, ['..a..', '.aba.', 'abcba', '.aaa.'], { a: RAMP.pink[1], b: RAMP.pink[0], c: RAMP.yellow[1] });
  }
  const rim = [];
  for (let a = 0; a < 360; a += 3) {
    const rad = a * Math.PI / 180;
    for (let d = Math.max(W, H); d > 4; d--) {
      const x = Math.round(ox + W / 2 + Math.cos(rad) * d), y = Math.round(oy + H / 2 + Math.sin(rad) * d);
      if (wet(x, y, 0)) { rim.push([x, y]); break; }
    }
  }
  let last = null;
  rim.sort((a, b) => a[1] - b[1]).filter(([x, y]) => {
    const near = last && last.some(([lx, ly]) => Math.hypot(lx - x, ly - y) < 11);
    if (near) return false;
    (last ||= []).push([x, y]);
    return true;
  }).forEach(([x, y]) => {
    const s = between(rand, 12, 17);
    boulder(p, Math.max(0, Math.min(p.w - s, x - (s >> 1))), Math.max(0, Math.min(p.h - 12, y - 6)), s, Math.round(s * 0.76));
  });
  return { pix: p, ox, oy };
}
