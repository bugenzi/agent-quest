import { Pix, mix } from '../pix.js';
import { RAMP } from '../palette.js';
import { HAIR } from './hair.js';
import { HAIR_COLORS, SKIN, isGreen } from './look.js';

export const CELL = { w: 32, h: 48, cx: 16, foot: 44 };

const EDGE = '#211a24';
const EYE = '#2a2130';

// Fits the skull: half widths of the hair cap per row, counted from the crown.
const CAP = [4, 6, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 6];

function paintHair(p, mask, tones, { top, band, wavy, round, tight }) {
  const [light, base, dark] = tones;
  const is = (x, y) => mask.has(x, y);
  for (let y = 0; y < mask.h; y++) for (let x = 0; x < mask.w; x++) {
    if (!is(x, y)) continue;
    const mark = mask.hexAt(x, y);
    if (mark === '#0000ff') { p.set(x, y, band); continue; }
    if (mark === '#ff0000') { p.set(x, y, dark); continue; }
    let tone = base;
    const wave = wavy ? Math.round(Math.sin(y / 2.2) * 1.2) : 0;
    const strand = (x + wave + 40) % 4;
    if (round) {
      const curl = (x + (y >> 1) * 3) % 5;
      tone = curl === 0 && y % 2 === 0 ? dark : curl === 2 && y % 2 && x + y < 34 ? light : base;
    } else if (y >= top + 3 && y <= top + 5 && x > 9 && x < 19 && (x + y) % 5 !== 0) tone = light;
    else if (y > top + 5 && strand === 0) tone = dark;
    if (tight && tone === dark) tone = base;
    if (x >= 22 || !is(x, y + 1) || !is(x + 1, y)) tone = dark;
    p.set(x, y, tone);
  }
}

function maskFromRows(style) {
  const m = new Pix(CELL.w, CELL.h);
  return m.art(6, style.top, style.front, { h: '#00ff00', k: '#ff0000', b: '#0000ff' });
}

function backMask(style) {
  const m = new Pix(CELL.w, CELL.h);
  const front = maskFromRows(style);
  for (let y = 0; y < CELL.h; y++) {
    let from = 99, to = -1;
    for (let x = 0; x < CELL.w; x++) if (front.has(x, y)) { from = Math.min(from, x); to = Math.max(to, x); }
    if (to < 0) continue;
    const isBand = front.hexAt(15, y) === '#0000ff';
    const split = style.tails && y > style.nape;
    if (y <= style.nape || (style.length && !split)) {
      const narrow = y >= style.nape - 1 && !style.length ? 1 : 0;
      m.rect(from + narrow, y, to - from + 1 - narrow * 2, 1, isBand ? '#0000ff' : '#00ff00');
    } else if (split) m.withMode('over', () => { for (let x = 0; x < CELL.w; x++) if (front.has(x, y)) m.set(x, y, front.hexAt(x, y)); });
  }
  const last = Math.max(...style.front.map((r, i) => style.top + i));
  for (let y = last + 1; y <= style.nape; y++) {
    const inset = y >= style.nape - 1 ? 2 + (y - style.nape + 1) : y >= style.nape - 3 ? 1 : 0;
    m.rect(8 + inset, y, 16 - inset * 2, 1, '#00ff00');
  }
  if (style.length && !style.tails) for (let x = 9; x < 23; x += 3) m.set(x, style.length, '#00ff00');
  return m;
}

function sideMask(style) {
  const m = new Pix(CELL.w, CELL.h);
  const green = '#00ff00';
  const crown = style.bun ? 11 : style.round ? 8 : style.quiff ? 10 : style.spiky ? 11 : 11;
  const grow = style.round ? 2 : 0;
  CAP.forEach((half, i) => {
    const y = crown + i;
    if (y < 18) m.rect(16 - half - grow, y, half * 2 + grow + (style.round ? 1 : 0), 1, green);
  });
  for (let y = 18; y <= style.nape; y++) {
    const down = y - 18;
    const front = down < style.fringe ? 23 - down * 2 : down < style.fringe + 3 ? 16 : style.side ? 14 : 13;
    const inset = y > style.nape - 2 ? y - style.nape + 2 : 0;
    m.rect(8 - grow + inset, y, Math.max(2, front - 8 + grow - inset), 1, green);
  }
  if (style.fringe > 2) m.rect(21, 18, 3, 1, green);
  if (style.side) for (let y = 21; y <= style.nape; y++) m.rect(7, y, 8, 1, green);
  if (style.length && !style.tails) for (let y = style.nape; y <= style.length - 1; y++) m.rect(7 + (y > style.length - 3 ? 1 : 0), y, 7 - (y > style.length - 3 ? 1 : 0), 1, green);
  if (style.tails) for (let y = 24; y <= style.length - 1; y++) m.rect(9 + ((y >> 1) % 2), y, 4, 1, y === style.length - 3 ? '#0000ff' : green);
  if (style.bun) m.ellipse(6, 5, 9, 8, green).rect(10, 11, 4, 2, '#0000ff');
  if (style.quiff) m.rect(14, 8, 8, 2, green).rect(17, 7, 6, 4, green).rect(22, 9, 3, 6, green).rect(8, 20, 6, style.nape - 20, '#ff0000');
  if (style.spiky) [[8, 10], [12, 9], [17, 8], [21, 10], [6, 15], [6, 20], [7, 25]].forEach(([x, y]) => m.rect(x, y, 2, 3, green));
  return m;
}

const swing = { stand: 0, strideA: 1, strideB: -1, sit: 0, workA: 0, workB: 0 };
const LEATHER = RAMP.bark, GOLD = RAMP.gold, IRON = RAMP.iron;

function legs(p, look, view, pose, lift) {
  const b = look.bottom, s = look.shoes, bare = look.skirt ? SKIN[look.skin] : null;
  const shoe = (x, y, w) => p.rect(x, y, w, 2, s[1]).rect(x, y + 1, w, 1, s[3]).set(x, y, s[0]);
  if (view === 'side') {
    if (pose === 'sit') {
      p.rect(12, 37, 11, 4, b[2]).rect(13, 37, 9, 1, b[1]).rect(12, 40, 8, 1, b[3]).rect(20, 40, 3, 2, b[3]);
      return shoe(20, 42, 5);
    }
    const leg = (reach, tone, raise) => {
      const color = bare ? bare[tone - 1] : b[tone];
      for (let k = 0; k < 6 - raise; k++) p.rect(14 + Math.round(reach * k / 5), 36 + k, 4, 1, color);
      shoe(14 + reach, 42 - raise, 5);
    };
    if (lift) { leg(-lift * 4, 3, lift > 0 ? 1 : 0); leg(lift * 4, 2, lift > 0 ? 0 : 1); } else leg(0, 2, 0);
    p.rect(12, 36, 8, 1, b[2]);
    if (look.skirt) p.rect(12, 36, 8, 2, b[1]).rect(11, 38, 10, 2, b[2]).rect(11, 39, 10, 1, b[3]);
    return p;
  }
  if (pose === 'sit') {
    p.rect(11, 38, 10, 3, b[2]).rect(11, 38, 10, 1, b[1]);
    if (view === 'back') return p.rect(12, 41, 8, 2, b[3]);
    p.rect(11, 40, 4, 2, b[3]).rect(17, 40, 4, 2, b[3]);
    shoe(11, 42, 4); shoe(17, 42, 4);
    return p;
  }
  const raised = { left: lift > 0 ? 2 : 0, right: lift < 0 ? 2 : 0 };
  // At work the feet stand a little wider.
  const wide = pose === 'workA' || pose === 'workB' ? 1 : 0;
  for (const [x, up] of [[12 - wide, raised.left], [17 + wide, raised.right]]) {
    p.rect(x, 37, 3, 5 - up, bare ? bare[1] : b[2]).rect(x + 2, 37, 1, 5 - up, bare ? bare[2] : b[3]);
    shoe(x - (x < 14 ? 1 : 0), 42 - up, 4);
  }
  p.rect(12, 36, 8, 2, b[2]).rect(15, 38, 2, 1, b[4]);
  if (look.skirt) p.rect(11, 36, 10, 2, b[1]).rect(10, 38, 12, 2, b[2]).rect(10, 39, 12, 1, b[3]);
  return p;
}

const belt = (p, x, y, w, front) => {
  p.rect(x, y, w, 2, LEATHER[3]).rect(x, y, w, 1, LEATHER[1]);
  if (front) p.rect(x + (w >> 1) - 1, y, 2, 2, GOLD[1]);
};

function sideTorso(p, look, pose, lift, y) {
  const t = RAMP[look.topColor], skin = SKIN[look.skin], bare = look.top === 'strap' || look.top === 'vest';
  const cloth = look.top === 'plate' ? IRON : t;
  if (bare) p.rect(12, y, 8, 8, skin[1]).rect(12, y, 2, 8, skin[2]).rect(17, y + 1, 3, 3, skin[0]);
  else p.rect(12, y, 8, 8, cloth[2]).rect(12, y, 2, 8, cloth[3]).rect(18, y + 1, 2, 6, cloth[1]);
  if (look.top === 'vest') p.rect(12, y, 5, 8, t[2]).rect(12, y, 2, 8, t[3]);
  if (look.top === 'strap') { p.line(12, y, 19, y + 6, LEATHER[1]).line(12, y + 1, 19, y + 7, LEATHER[3]); p.rect(12, y + 7, 8, 2, t[2]); }
  if (look.top === 'robe') p.rect(12, y + 8, 8, 5, t[2]).rect(12, y + 8, 2, 5, t[3]).rect(12, y + 12, 8, 1, GOLD[2]);
  if (look.top === 'mail') p.rect(12, y, 8, 3, IRON[2]).rect(12, y, 8, 1, IRON[1]);
  belt(p, 12, y + 6, 8, false);
  const sleeve = bare ? skin : look.top === 'plate' || look.top === 'mail' ? [IRON[1], IRON[2], IRON[3]] : [t[1], t[2], t[3]];
  if (pose === 'sit') p.rect(14, y + 2, 4, 3, sleeve[0]).rect(16, y + 4, 5, 2, sleeve[0]).rect(16, y + 5, 5, 1, sleeve[2]).rect(21, y + 4, 2, 2, skin[1]);
  else {
    const reach = lift * -3;
    for (let k = 0; k < 7; k++) {
      const x = 14 + Math.round(reach * k / 6), arm = k > 2 && !look.chief ? skin : k > 5 ? skin : sleeve;
      p.rect(x, y + 1 + k, 3, 1, arm[1]).set(x, y + 1 + k, arm[2]);
    }
  }
  if (look.chief) p.round(12, y - 1, 7, 4, look.pads[2], 1).rect(13, y - 1, 4, 1, look.pads[0]).rect(12, y + 2, 7, 1, look.pads[3]);
  return p;
}

function torso(p, look, view, pose, lift, oy) {
  const y = 29 + oy;
  if (view === 'side') return sideTorso(p, look, pose, lift, y);
  const t = RAMP[look.topColor], skin = SKIN[look.skin], front = view === 'front';
  const bare = look.top === 'strap' || look.top === 'vest', cloth = look.top === 'plate' ? IRON : t;
  if (bare) {
    p.rect(11, y, 10, 9, skin[1]).rect(11, y, 3, 6, skin[0]).rect(19, y + 1, 2, 8, skin[2]);
    if (front) p.rect(12, y + 3, 3, 1, skin[2]).rect(17, y + 3, 3, 1, skin[2]).rect(15, y + 1, 2, 5, skin[2]);
    else p.rect(15, y + 1, 2, 5, skin[2]);
  } else p.rect(11, y, 10, 9, cloth[2]).rect(11, y, 3, 8, cloth[1]).rect(19, y + 1, 2, 8, cloth[3]);
  if (look.top === 'tunic') { p.rect(13, y, 6, 1, t[3]); if (front) p.rect(15, y, 2, 3, skin[1]).set(14, y + 1, t[4]).set(17, y + 1, t[4]); }
  if (look.top === 'vest') p.rect(11, y, 4, 7, t[2]).rect(11, y, 1, 7, t[1]).rect(17, y, 4, 7, t[2]).rect(20, y, 1, 7, t[3]).rect(front ? 14 : 13, y, front ? 1 : 6, 7, t[3]);
  if (look.top === 'strap') { p.line(11, y, 20, y + 6, LEATHER[1]).line(11, y + 1, 20, y + 7, LEATHER[3]); p.rect(11, y + 7, 10, 2, t[2]).rect(12, y + 8, 8, 1, t[3]); }
  if (look.top === 'plate') { p.rect(12, y + 1, 8, 4, IRON[1]).rect(12, y + 4, 8, 1, IRON[3]); if (front) p.rect(14, y + 1, 4, 3, GOLD[2]).rect(15, y + 1, 2, 2, t[1]); }
  if (look.top === 'mail') { p.rect(11, y, 3, 6, IRON[2]).rect(18, y, 3, 6, IRON[3]); for (let k = 0; k < 6; k += 2) p.set(12, y + k, IRON[1]).set(19, y + k, IRON[2]); if (front) p.rect(14, y + 2, 4, 1, GOLD[1]); }
  if (look.top === 'robe') { p.rect(11, y + 8, 10, 3, t[2]).rect(10, y + 11, 12, 2, t[2]).rect(10, y + 12, 12, 1, GOLD[2]); if (front) p.rect(15, y, 2, 12, GOLD[2]).rect(15, y, 1, 12, GOLD[1]); }
  belt(p, 11, y + 6, 10, front);
  const armUp = { left: lift < 0 ? 1 : 0, right: lift > 0 ? 1 : 0 };
  const sleeve = bare ? skin : look.top === 'plate' || look.top === 'mail' ? [IRON[1], IRON[2], IRON[3]] : [t[1], t[2], t[3]];
  if (pose === 'workA' || pose === 'workB') return p;   // both arms are on the tool, see `labour`
  if (pose === 'sit') {
    const dir = front ? 2 : 0;
    p.rect(9, y + 1, 2, 5, sleeve[0]).rect(21, y + 1, 2, 5, sleeve[2]).rect(9 + dir, y + 6, 2, 2, skin[1]).rect(21 - dir, y + 6, 2, 2, skin[1]);
  } else {
    const long = look.chief ? 5 : 2;
    p.rect(9, y + 1, 2, 7 - armUp.left, skin[0]).rect(10, y + 3, 1, 5 - armUp.left, skin[1]).rect(9, y + 1, 2, long, sleeve[0]).rect(11, y + 2, 1, 4, bare ? skin[2] : cloth[3]);
    p.rect(21, y + 1, 2, 7 - armUp.right, skin[1]).rect(22, y + 3, 1, 5 - armUp.right, skin[2]).rect(21, y + 1, 2, long, sleeve[1]).rect(20, y + 2, 1, 4, bare ? skin[2] : cloth[4]);
    if (!look.chief) p.rect(9, y + 5 - armUp.left, 2, 1, LEATHER[1]).rect(21, y + 5 - armUp.right, 2, 1, LEATHER[2]);
  }
  if (look.chief) pads(p, look, y);
  return p;
}

// The shoulder pads of a chief.
function pads(p, look, y) {
  const [shine, light, base, shade] = look.pads;
  for (const x of [7, 20]) {
    p.round(x, y - 1, 5, 4, base, 1).rect(x + 1, y - 1, 3, 1, light).rect(x, y + 2, 5, 1, shade).set(x + 1, y, shine);
    p.rect(x === 7 ? x : x + 4, y - 3, 1, 3, RAMP.bone[1]);
  }
}

// A cape hangs behind the legs and, seen from the back, covers the whole chief.
function cape(p, look, view, pose, lift, oy) {
  const t = RAMP[look.topColor], y = 29 + oy, long = pose === 'sit' ? 9 : 12;
  if (view === 'side') {
    for (let k = 0; k < long; k++) p.rect(9 - (k >> 2) - (lift ? k >> 2 : 0), y + k, 5, 1, k > long - 2 ? t[4] : t[3]);
    return;
  }
  for (let k = 0; k < long; k++) {
    const half = 6 + Math.min(2, k >> 2);
    p.rect(16 - half, y + k, half * 2, 1, k === long - 1 ? GOLD[2] : t[3]);
    if (view === 'back') p.rect(16 - half, y + k, 3, 1, k === long - 1 ? GOLD[1] : t[2]).set(14, y + k, t[4]).set(18, y + k, t[4]);
  }
}

function face(p, look, view, oy, blink) {
  const [lit, skin, low] = SKIN[look.skin], y = 17 + oy, green = isGreen(look.skin);
  const blush = mix(skin, green ? '#d8a03c' : '#ff6f7d', green ? 0.24 : 0.42), mouth = mix(low, green ? '#2c3a1c' : '#a03a45', 0.5);
  if (view === 'side') {
    p.round(9, y - 1, 14, 14, skin, 3).rect(17, y + 2, 5, 7, lit).rect(10, y + 11, 10, 1, low).set(23, y + 7, skin).set(23, y + 6, skin);
    p.rect(13, y + 5, 3, 4, skin).rect(13, y + 6, 1, 2, low).set(14, y + 6, lit);
    if (green) p.rect(9, y + 4, 5, 2, skin).rect(7, y + 3, 4, 2, skin).set(6, y + 2, skin).rect(9, y + 6, 4, 1, low).rect(18, y + 9, 5, 2, skin).rect(18, y + 11, 5, 1, low);
    if (blink) p.rect(19, y + 6, 3, 1, EYE);
    else p.rect(19, y + 4, 3, 1, EYE).rect(20, y + 5, 2, 2, EYE).rect(19, y + 5, 1, 2, green ? '#fff3b0' : '#ffffff');
    p.rect(18, y + 8, 3, 1, blush).set(21, y + 10, mouth);
    if (green) p.rect(20, y + 8, 1, 3, '#fffbe8').set(20, y + 10, RAMP.bone[2]);
    return;
  }
  p.round(9, y - 1, 14, 14, skin, 3).rect(8, y + 5, 1, 3, skin).rect(23, y + 5, 1, 3, low);
  if (green) {
    // Long ears and a heavy jaw.
    p.rect(6, y + 4, 3, 2, skin).rect(5, y + 3, 2, 2, skin).set(7, y + 6, low).rect(6, y + 5, 2, 1, low).rect(23, y + 4, 3, 2, skin).rect(25, y + 3, 2, 2, low).rect(24, y + 5, 2, 1, low);
    p.rect(9, y + 9, 14, 3, skin);
  }
  if (view === 'back') return;
  p.rect(12, y + 1, 7, 8, lit).rect(11, y + 11, 10, 1, low).rect(21, y + 3, 1, 7, low);
  for (const [x, white] of [[11, 11], [18, 20]]) {
    if (blink) { p.rect(x, y + 6, 3, 1, EYE); continue; }
    p.rect(x, y + 4, 3, 1, EYE).rect(x, y + 5, 3, 2, EYE).rect(white, y + 5, 1, 2, green ? '#fff3b0' : '#ffffff');
  }
  p.rect(10, y + 8, 2, 1, blush).rect(20, y + 8, 2, 1, blush);
  if (!green) { p.rect(15, y + 9, 2, 1, mouth); return; }
  p.rect(15, y + 7, 2, 1, low).rect(13, y + 10, 6, 1, mouth);
  for (const x of [12, 19]) p.rect(x, y + 8, 1, 3, '#fffbe8').set(x, y + 10, RAMP.bone[2]);
}

function beard(p, look, view, oy) {
  const [, base, dark] = HAIR_COLORS[look.hairColor], y = 17 + oy;
  if (view === 'back') return;
  const side = view === 'side';
  if (look.beard === 'moustache') p.rect(side ? 19 : 13, y + 8, side ? 4 : 6, 1, base).rect(side ? 19 : 13, y + 9, 1, 1, dark);
  else {
    const tone = look.beard === 'stubble' ? mix(SKIN[look.skin][1], base, 0.45) : base;
    if (side) p.rect(14, y + 8, 3, 4, tone).rect(15, y + 9, 8, 3, tone).rect(16, y + 12, 6, 1, tone).set(21, y + 10, dark);
    else {
      p.rect(9, y + 7, 2, 4, tone).rect(21, y + 7, 2, 4, tone).rect(10, y + 9, 12, 3, tone).rect(12, y + 12, 8, 1, tone).rect(13, y + 8, 6, 1, tone);
      p.rect(15, y + 10, 2, 1, mix(SKIN[look.skin][2], '#a03a45', 0.4));
    }
  }
}

function eyewear(p, look, view, oy) {
  const y = 17 + oy;
  if (view === 'back') return;
  const side = view === 'side';
  if (look.eyewear === 'patch') {
    p.line(side ? 12 : 9, y + 2, side ? 21 : 13, y + 4, EDGE).rect(side ? 18 : 11, y + 4, 4, 3, EDGE).rect(side ? 19 : 12, y + 7, 2, 1, EDGE);
    if (!side) p.line(14, y + 4, 22, y + 1, EDGE);
  } else if (look.eyewear === 'paint') {
    const c = RAMP[look.topColor];
    for (const x of side ? [18] : [10, 19]) p.rect(x, y + 7, 3, 1, c[1]).rect(x, y + 9, 3, 1, c[2]);
  } else {
    p.rect(9, y + 4, side ? 13 : 14, 1, LEATHER[2]);
    for (const x of side ? [18] : [10, 17]) p.round(x, y + 3, 5, 5, GOLD[3], 1).rect(x + 1, y + 4, 3, 3, RAMP.frost[2]).set(x + 1, y + 4, RAMP.frost[0]);
  }
}

function horns(p, y, side) {
  const [, light, base, shade] = RAMP.bone;
  if (side) { p.rect(10, y + 2, 3, 3, base).rect(8, y, 3, 3, base).rect(7, y - 3, 2, 4, light).set(7, y - 4, light).rect(10, y + 4, 3, 1, shade); return; }
  for (const [x, d] of [[7, -1], [24, 1]]) p.rect(x - 1, y + 1, 3, 3, base).rect(x + d * 2 - 1, y - 1, 3, 3, base).rect(x + d * 3 - (d > 0 ? 1 : 0), y - 4, 2, 4, light).rect(x - 1, y + 3, 3, 1, shade);
}

function hat(p, name, look, view, oy) {
  const t = RAMP[look.topColor], y = 11 + oy, side = view === 'side', front = view === 'front';
  const dome = (r, top, h, from = 8, w = 16) => {
    for (let j = 0; j < h; j++) {
      const inset = Math.max(0, [4, 2, 1][j] ?? 0);
      p.rect(from + inset, top + j, w - inset * 2, 1, r[2]).rect(from + inset, top + j, Math.max(1, 5 - inset), 1, r[1]).rect(from + w - inset - 3, top + j, 3, 1, r[3]);
    }
    p.rect(from + 5, top + 1, 4, 1, r[0]);
  };
  if (name === 'bandana') {
    dome(t, y, 6);
    p.rect(8, y + 5, 16, 2, t[1]).rect(8, y + 6, 16, 1, t[3]);
    for (const [dx, dy] of [[0, 1], [4, 2], [8, 1], [2, 4], [7, 4]]) p.set(11 + dx, y + dy, '#fff6e0');
    if (!front) p.rect(side ? 5 : 14, y + 6, 4, 2, t[2]).rect(side ? 4 : 13, y + 8, 2, 3, t[3]).rect(side ? 7 : 17, y + 8, 2, 4, t[2]);
  } else if (name === 'furcap') {
    dome(LEATHER, y - 1, 7);
    p.rect(7, y + 4, 18, 3, RAMP.brown[1]).rect(7, y + 6, 18, 1, RAMP.brown[3]);
    for (let x = 7; x < 25; x += 3) p.set(x, y + 3, RAMP.brown[1]).set(x + 1, y + 7, RAMP.brown[2]);
    p.rect(side ? 5 : 22, y + 6, 3, 7, RAMP.brown[2]).rect(side ? 5 : 22, y + 8, 3, 1, LEATHER[3]).rect(side ? 5 : 22, y + 11, 3, 1, LEATHER[3]);
  } else if (name === 'miner') {
    dome(GOLD, y - 1, 7);
    p.rect(14, y - 2, 4, 7, GOLD[1]).rect(17, y - 2, 1, 7, GOLD[3]);
    p.rect(side ? 8 : 6, y + 5, 20, 2, GOLD[1]).rect(side ? 8 : 6, y + 6, 20, 1, GOLD[3]);
    if (front) p.round(13, y, 6, 5, EDGE, 1).rect(14, y + 1, 4, 3, '#fff6c8').rect(15, y + 1, 2, 2, '#ffffff');
    if (side) p.rect(22, y, 4, 5, EDGE).rect(24, y + 1, 2, 3, '#fff6c8');
  } else if (name === 'hood') {
    const r = RAMP.pine;
    p.round(7, y - 2, 18, 9, r[2], 3).rect(9, y - 1, 6, 3, r[1]).rect(20, y, 4, 6, r[3]).rect(7, y + 5, 2, 9, r[2]).rect(23, y + 5, 2, 9, r[3]);
    if (view === 'back') p.round(7, y + 1, 18, 16, r[2], 2).rect(8, y + 3, 4, 11, r[1]).rect(21, y + 3, 3, 12, r[3]).rect(15, y + 5, 2, 9, r[3]);
    else if (side) p.round(7, y + 1, 11, 15, r[2], 2).rect(8, y + 3, 3, 10, r[3]).rect(16, y + 5, 2, 9, r[4]);
    else p.rect(9, y + 5, 14, 1, r[4]);
    p.poly(side ? [[7, y - 1], [3, y + 4], [9, y + 5]] : [[14, y - 2], [16, y - 5], [19, y - 2]], r[2]);
  } else if (name === 'feather') {
    p.ellipse(6, y - 1, 20, 8, t[3]).ellipse(6, y - 1, 19, 6, t[2]).ellipse(8, y, 9, 3, t[1]).rect(8, y + 5, 16, 1, t[4]).rect(side ? 8 : 6, y + 5, side ? 19 : 20, 2, t[2]).rect(side ? 8 : 6, y + 6, side ? 19 : 20, 1, t[4]);
    const x = side ? 10 : 21;
    p.line(x, y + 3, x - 4, y - 4, '#fff6e0').line(x + 1, y + 3, x - 3, y - 4, RAMP.red[1]).line(x + 1, y + 2, x - 2, y - 3, RAMP.red[2]);
  } else if (name === 'helm') {
    dome(IRON, y - 1, 8);
    p.rect(15, y - 3, 2, 9, GOLD[2]).rect(15, y - 3, 1, 9, GOLD[1]).rect(8, y + 5, 16, 2, IRON[1]).rect(8, y + 7, 16, 1, IRON[3]);
    if (front) p.rect(15, y + 6, 2, 6, IRON[1]).rect(16, y + 6, 1, 6, IRON[3]).rect(8, y + 7, 2, 7, IRON[2]).rect(22, y + 7, 2, 7, IRON[3]);
    if (side) p.rect(21, y + 6, 2, 5, IRON[1]).rect(9, y + 7, 7, 7, IRON[2]).rect(9, y + 7, 2, 7, IRON[3]);
    if (view === 'back') p.rect(8, y + 7, 16, 8, IRON[2]).rect(9, y + 7, 3, 7, IRON[1]).rect(21, y + 7, 3, 8, IRON[3]);
  } else if (name === 'wizard') {
    const r = RAMP.arcane;
    p.poly([[9, y + 4], [14, y - 5], [side ? 11 : 20, y - 9], [19, y - 3], [23, y + 4]], r[2]).poly([[10, y + 4], [14, y - 4], [15, y - 5], [14, y + 4]], r[1]).rect(20, y + 1, 3, 3, r[3]);
    p.ellipse(4, y + 3, 24, 5, r[3]).ellipse(4, y + 3, 24, 4, r[2]).rect(9, y + 2, 14, 2, GOLD[2]).rect(9, y + 2, 14, 1, GOLD[1]);
    if (view !== 'back') p.rect(side ? 17 : 14, y - 2, 3, 1, GOLD[0]).rect(side ? 18 : 15, y - 3, 1, 3, GOLD[0]);
  } else if (name === 'horned') {
    dome(IRON, y - 1, 7);
    p.rect(8, y + 5, 16, 2, GOLD[2]).rect(8, y + 5, 16, 1, GOLD[1]).rect(15, y - 1, 2, 6, IRON[1]);
    horns(p, y, side);
  } else if (name === 'tuft') {
    p.rect(14, y - 4, 4, 6, t[2]).rect(14, y - 4, 1, 6, t[1]).rect(17, y - 4, 1, 6, t[3]).rect(12, y - 6, 3, 3, t[2]).rect(17, y - 6, 3, 3, t[3]).rect(15, y - 7, 2, 3, t[1]).rect(13, y + 1, 6, 1, GOLD[2]);
  } else if (name === 'crown') {
    p.rect(9, y + 2, 14, 4, GOLD[2]).rect(9, y + 2, 14, 1, GOLD[1]).rect(9, y + 5, 14, 1, GOLD[3]);
    for (const x of [9, 13, 17, 21]) p.rect(x, y - 1, 2, 3, GOLD[1]).set(x + 1, y + 1, GOLD[2]);
    if (view !== 'back') p.rect(side ? 19 : 15, y + 3, 2, 2, RAMP.red[1]);
  } else if (name === 'circlet') {
    p.rect(8, y + 5, 16, 2, GOLD[2]).rect(8, y + 5, 16, 1, GOLD[0]);
    if (view !== 'back') p.rect(side ? 20 : 14, y + 4, side ? 3 : 4, 4, GOLD[3]).rect(side ? 21 : 15, y + 5, 2, 2, RAMP.arcane[1]);
  } else if (name === 'plume') {
    dome(IRON, y - 1, 8);
    p.rect(8, y + 5, 16, 2, IRON[1]).rect(8, y + 6, 16, 1, IRON[3]);
    if (side) p.ellipse(5, y - 5, 17, 6, t[3]).ellipse(6, y - 5, 15, 4, t[1]).rect(5, y - 2, 4, 9, t[2]);
    else p.rect(14, y - 5, 4, 8, t[2]).rect(14, y - 5, 1, 8, t[1]).rect(17, y - 5, 1, 8, t[3]);
    if (view === 'back') p.rect(14, y + 1, 4, 13, t[2]).rect(17, y + 1, 1, 13, t[3]);
  }
}

// ---------------------------------------------------------------- work

const TOOLS = {
  pick(p, x, y) { p.rect(x - 7, y + 1, 15, 2, IRON[2]).rect(x - 7, y + 1, 15, 1, IRON[0]).rect(x - 8, y + 2, 2, 3, IRON[2]).rect(x + 7, y + 2, 2, 3, IRON[3]).rect(x - 1, y, 3, 4, LEATHER[2]); },
  axe(p, x, y) { p.rect(x - 1, y, 3, 5, LEATHER[2]).poly([[x + 1, y], [x + 8, y - 3], [x + 8, y + 7], [x + 1, y + 4]], IRON[2]).rect(x + 6, y - 2, 2, 8, IRON[0]); },
  hammer(p, x, y) { p.rect(x - 5, y - 1, 11, 6, IRON[2]).rect(x - 5, y - 1, 11, 1, IRON[0]).rect(x - 5, y + 4, 11, 1, IRON[3]).rect(x - 1, y - 1, 3, 6, GOLD[2]); },
  staff(p, x, y) { p.rect(x - 1, y + 2, 3, 4, GOLD[2]).ellipse(x - 3, y - 4, 7, 7, RAMP.arcane[2]).ellipse(x - 2, y - 3, 4, 4, RAMP.arcane[0]); },
};
const SPARKS = { pick: ['#ffe9a0', '#ffffff', '#ffc044'], axe: ['#e0b070', '#c08a50', '#f4d49a'], hammer: ['#ffb040', '#fff0b0', '#ff7a2a'], staff: ['#e9b8ff', '#ffffff', '#b56cf0'] };

// Both arms and the tool. A: swung back over the shoulder. B: down on the rock in front. The body turned away
// from us hides the lower half of the handle, so the tool goes behind it.
function labour(p, look, view, pose, oy, tool) {
  const skin = SKIN[look.skin], y = 29 + oy, raised = pose === 'workA';
  const [hx, hy] = raised ? [26, y - 21] : [view === 'side' ? 28 : 16, y - 25];
  const [gx, gy] = raised ? [21, y - 3] : [view === 'side' ? 22 : 16, y - 8];
  const wield = () => {
    const wood = RAMP.wood;
    for (const [d, c] of [[-1, wood[1]], [0, wood[2]], [1, wood[3]]]) p.line(gx + d, gy + 3, hx + d, hy + 2, c);
    (TOOLS[tool] || TOOLS.pick)(p, hx, hy);
  };
  if (view === 'front') wield(); else p.behind(wield);
  const arms = raised ? [[10, 15], [22, 21]] : [[9, 13], [22, 19]];
  arms.forEach(([from, to], i) => {
    for (let k = 0; k < 9; k++) {
      const x = Math.round(from + (to - from) * k / 8);
      const paint = () => p.rect(x, y + 2 - k, 2, 2, k < 3 && look.chief ? RAMP[look.topColor][i ? 3 : 1] : skin[i ? 1 : 0]);
      if (k > 3 && view === 'back') p.behind(paint); else paint();
    }
  });
  if (look.chief) pads(p, look, y);
}

function sparks(p, view, oy, tool) {
  const [a, b, c] = SPARKS[tool] || SPARKS.pick, y = 5 + oy, x = view === 'side' ? 27 : 16;
  for (const [dx, dy, tone] of [[-11, 1, a], [-9, -3, c], [10, 0, a], [12, 4, c], [7, -4, b], [-6, -5, b], [-12, 5, c]]) p.rect(x + dx, y + dy, dx % 2 ? 2 : 1, dx % 2 ? 2 : 1, tone);
}

// What a peon carries on its back while it walks.
function burden(p, look, view, oy) {
  const y = 27 + oy;
  const draw = {
    gold() { const s = RAMP.wood; p.round(8, y, 16, 11, s[3], 4).round(8, y, 13, 9, s[2], 3).rect(10, y + 2, 4, 3, s[1]).rect(11, y - 3, 9, 3, GOLD[2]).rect(12, y - 4, 3, 2, GOLD[0]).rect(17, y - 3, 2, 1, GOLD[0]); },
    wood() { for (const [dx, dy] of [[0, 0], [1, 4], [0, 8]]) p.rect(4 + dx, y + dy - 2, 23, 4, LEATHER[2]).rect(4 + dx, y + dy - 2, 23, 1, LEATHER[1]).rect(25 + dx, y + dy - 2, 2, 4, RAMP.wood[1]).rect(4 + dx, y + dy - 2, 2, 4, RAMP.wood[1]); },
    stone() { p.round(8, y - 2, 16, 11, RAMP.stone[3], 3).round(8, y - 2, 12, 8, RAMP.stone[2], 3).rect(10, y - 1, 5, 2, RAMP.stone[1]); },
  }[look.load] || (() => {});
  if (view === 'side') {
    const s = look.load === 'gold' ? RAMP.wood : look.load === 'wood' ? LEATHER : RAMP.stone;
    const paint = () => {
      p.round(3, y - 1, 11, 12, s[2], 3).rect(4, y + 1, 3, 7, s[1]).rect(5, y + 9, 8, 1, s[3]);
      if (look.load === 'gold') p.rect(5, y - 3, 7, 3, GOLD[2]).rect(6, y - 4, 3, 2, GOLD[0]);
      if (look.load === 'wood') for (const dy of [1, 5]) p.ellipse(4, y + dy, 8, 4, RAMP.wood[1]).rect(7, y + dy + 1, 2, 2, RAMP.wood[3]);
    };
    p.behind(paint);
  } else if (view === 'back') draw();
  else p.behind(draw);
}

// Sub-agents are shorter. Scaling the sprite would break its pixels, so rows of the body are taken out instead.
function squash(p, rows) {
  const out = new Pix(p.w, p.h);
  let to = p.h - 1;
  for (let y = p.h - 1; y >= 0; y--) {
    if (rows.includes(y)) continue;
    for (let x = 0; x < p.w; x++) if (p.has(x, y)) out.set(x, to, p.hexAt(x, y));
    to--;
  }
  return out;
}

const COVERS_CROWN = new Set(['bandana', 'furcap', 'miner', 'hood', 'feather', 'helm', 'wizard', 'horned', 'plume']);

// dir is down, up or right. Left is mirrored by the caller. `tool` matters in the two work poses, `loaded` on the walk.
export function drawFigure(look, dir, pose, { blink = false, tool = 'pick', loaded = false } = {}) {
  const p = new Pix(CELL.w, CELL.h);
  const view = dir === 'down' ? 'front' : dir === 'up' ? 'back' : 'side';
  const lift = swing[pose], working = pose === 'workA' || pose === 'workB';
  const oy = pose === 'sit' ? 3 : pose === 'workB' ? 1 : lift || pose === 'workA' ? -1 : 0;
  const style = HAIR[look.hair];
  const tones = HAIR_COLORS[look.hairColor];
  const topper = look.job || look.extra;
  const covered = COVERS_CROWN.has(topper);

  if (look.chief && view !== 'back') cape(p, look, view, pose, lift, oy);
  legs(p, look, view, pose, lift);
  const long = style.length && !style.tails && topper !== 'hood';
  if (long && view === 'front') p.rect(9, 27 + oy, 14, 6, tones[2]);
  torso(p, look, view, pose, lift, oy);
  if (look.chief && view === 'back') { cape(p, look, view, pose, lift, oy); pads(p, look, 29 + oy); }
  if (look.badge && view !== 'back') p.rect(view === 'side' ? 17 : 18, 36 + oy, 3, 3, LEATHER[1]).rect(view === 'side' ? 17 : 18, 36 + oy, 3, 1, LEATHER[3]).set(view === 'side' ? 18 : 19, 37 + oy, GOLD[1]);

  const head = new Pix(CELL.w, CELL.h);
  face(head, look, view, 0, blink);
  if (look.beard && !style.length) beard(head, look, view, 0);
  let mask = view === 'front' ? maskFromRows(style) : view === 'back' ? backMask(style) : sideMask(style);
  if (covered) {
    const kept = new Pix(CELL.w, CELL.h);
    for (let y = 14; y < CELL.h; y++) for (let x = 0; x < CELL.w; x++) if (mask.has(x, y)) kept.set(x, y, mask.hexAt(x, y));
    mask = kept;
  }
  if (view !== 'back') for (let y = 14; y < 24; y++) for (let x = 8; x < 24; x++) {
    if (mask.has(x, y) && !mask.has(x, y + 1) && head.has(x, y + 1) && y + 1 < 21) head.set(x, y + 1, SKIN[look.skin][2]);
  }
  const cropped = style.tight ? tones.map(c => mix(c, SKIN[look.skin][2], 0.28)) : tones;
  paintHair(head, mask, cropped, { ...style, top: Math.max(style.top, 9), band: RAMP[look.topColor][1] });
  if (look.eyewear) eyewear(head, look, view, 0);
  p.blit(head, 0, oy);
  if (topper) hat(p, topper, look, view, oy);
  if (working) labour(p, look, view, pose, oy, tool);
  if (loaded && look.load) burden(p, look, view, oy);
  const done = (look.badge ? squash(p, pose === 'sit' ? [35, 38, 40] : [32, 34, 38, 39]) : p).outline(EDGE);
  if (pose === 'workB') sparks(done, view, look.badge ? 4 : 0, tool);
  return done;
}
