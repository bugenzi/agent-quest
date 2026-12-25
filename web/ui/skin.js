import { clouds, speck, stoneAt } from '../art/brush.js';
import { pixToCanvas } from '../art/canvas.js';
import { INK, RAMP } from '../art/palette.js';
import { Pix, mix } from '../art/pix.js';

// The panels are painted by the same code as the realm. Everything ends up in CSS variables that style.css uses.

const SIZE = 64;

function slab() {
  const p = new Pix(SIZE, SIZE), ramp = ['#55525c', '#47444e', '#3c3943', '#322f39'];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const s = stoneAt(x, y, 16, 5, { loop: 4 }), v = s.dx + s.dy * 1.3 + (s.id - 0.5) * 0.7;
    p.set(x, y, s.edge < 1.2 ? '#26232c' : v < -0.62 ? ramp[0] : v < -0.12 ? ramp[1] : v < 0.38 ? ramp[2] : ramp[3]);
  }
  return p;
}

function planks() {
  const p = new Pix(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const board = Math.floor(x / 16), at = x % 16, grain = clouds(x * 4, y, 16, 31 + board * 7, 16);
    const seam = at === 0 || (y + board * 27) % SIZE === 0;
    p.set(x, y, seam ? '#1f1513' : at === 1 ? '#4d3528' : mix('#35241d', '#463025', grain > 0.55 ? 0.9 : grain > 0.42 ? 0.5 : 0.1));
  }
  return p;
}

function parchment() {
  const p = new Pix(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const v = clouds(x, y, 16, 9, 4) * 0.7 + clouds(x, y, 8, 4, 8) * 0.3, fleck = speck(x, y, 3);
    p.set(x, y, fleck > 0.985 ? '#d6c08e' : v > 0.6 ? '#f0e2bd' : v > 0.4 ? '#ebdbb2' : '#e6d4a8');
  }
  return p;
}

// A picture frame that CSS cuts into nine pieces. `inner` fills the middle.
function frame(ramp, { rivets = false, inner = null } = {}) {
  const p = new Pix(18, 18);
  if (inner) p.rect(3, 3, 12, 12, inner);
  p.frame(0, 0, 18, 18, INK);
  p.frame(1, 1, 16, 16, ramp[2]).rect(1, 1, 16, 1, ramp[1]).rect(1, 1, 1, 16, ramp[1]).rect(1, 16, 16, 1, ramp[3]).rect(16, 1, 1, 16, ramp[3]);
  p.frame(2, 2, 14, 14, ramp[3]).frame(3, 3, 12, 12, INK);
  if (rivets) for (const [x, y] of [[0, 0], [12, 0], [0, 12], [12, 12]]) {
    p.rect(x, y, 6, 6, INK).rect(x + 1, y + 1, 4, 4, ramp[2]).rect(x + 1, y + 1, 4, 1, ramp[1]).rect(x + 1, y + 1, 1, 4, ramp[1]).rect(x + 1, y + 4, 4, 1, ramp[4]).set(x + 2, y + 2, ramp[0]);
  }
  return p;
}

// A square of metal to press. It has no rivets, so it stays small.
function key(ramp, top, low) {
  const p = new Pix(12, 12);
  p.rect(0, 0, 12, 12, INK).rect(1, 1, 10, 10, ramp[2]).rect(1, 1, 10, 1, ramp[0]).rect(1, 1, 1, 10, ramp[1]).rect(1, 10, 10, 1, ramp[4]).rect(10, 1, 1, 10, ramp[3]);
  return p.rect(2, 2, 8, 8, INK).rect(3, 3, 6, 3, top).rect(3, 6, 6, 3, low);
}

const url = pix => `url(${pixToCanvas(pix).toDataURL()})`;

export function paintSkin(root = document.documentElement) {
  const skin = {
    slab: slab(),
    planks: planks(),
    parchment: parchment(),
    frame: frame(RAMP.gold, { rivets: true }),
    'frame-iron': frame(RAMP.iron),
    key: key(RAMP.iron, '#4a4754', '#393642'),
    'key-hot': key(RAMP.gold, '#5c5668', '#474253'),
    'key-on': key(RAMP.gold, '#a8522a', '#83361f'),
  };
  for (const [name, pix] of Object.entries(skin)) root.style.setProperty(`--${name}`, url(pix));
}
