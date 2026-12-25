import { hash } from './brush.js';
import { pixToCanvas } from './canvas.js';
import { armchair, bench, chair, coffee, lamp, meetingTable, roundTable, rug, sofa } from './props/camp.js';
import { PORTAL_FRAMES, aquarium, bookshelf, cabinet, container, crate, globe, painting, pingpong, serverRack, sign, waterCooler, whiteboard, windowPane } from './props/gear.js';
import { plant, pond, rock, tree } from './props/nature.js';
import { SITE_KINDS, work } from './props/work.js';

const TILE = 32;

// The map and the simulation know every thing by the plain name of its role. This is what each role looks like here:
//   desk          the site a peon works at        chair         where the worker stands, or a stump at a fire
//   sofa          log bench or settle             armchair      throne, fur seat or hay bale
//   roundTable    camp fire, barrel, long board   meetingTable  war table with a map
//   bookshelf     tomes, scrolls and potions      whiteboard    quest board
//   painting      banner, map or mine entrance    window        lit arrow slits
//   coffee        cauldron and kitchen board      waterCooler   water barrel
//   cabinet       treasure chest or weapon rack   pingpong      training ring
//   serverRack    furnace                         container     supply wagon
//   globe         portal or spyglass              aquarium      alchemist's table
const PAINTERS = {
  desk: work, chair, sofa, armchair, roundTable, meetingTable, plant, bookshelf, rug, lamp, whiteboard, painting,
  window: windowPane, waterCooler, coffee, cabinet, pingpong, serverRack, container, globe, aquarium, tree, rock, pond, bench, sign,
};

export const PROP_KINDS = Object.keys(PAINTERS);

export const VARIANTS = {
  desk: SITE_KINDS,
  chair: ['spot', 'stump', 'stool', 'keg'],
  sofa: ['fur', 'red', 'blue', 'teal'],
  armchair: ['throne', 'fur', 'hay'],
  roundTable: ['fire', 'barrel', 'board'],
  plant: ['fern', 'bush', 'mushroom', 'flower', 'cactus', 'skulls', 'crystal', 'icicle', 'cinder', 'shrub', 'wildflowers'],
  lamp: ['torch', 'brazier'],
  painting: ['banner', 'shield', 'trophy', 'map', 'mouth'],
  cabinet: ['chest', 'rack'],
  container: ['blue', 'teal', 'orange', 'red'],
  globe: ['portal', 'spyglass'],
  tree: ['oak', 'pine', 'dead', 'autumn'],
  rug: ['red', 'teal', 'blue', 'purple', 'woven', 'hide', 'rails', 'runes'],
};

// Things with moving parts and how many frames they have. A list names the only variants that move.
const MOVES = {
  serverRack: [4], aquarium: [3], pond: [2], coffee: [4], lamp: [4], globe: [PORTAL_FRAMES, 'portal'], roundTable: [4, 'fire'], desk: [4, 'anvil', 'runes', 'scrolls'],
};

export function framesOf(prop) {
  const [count = 1, ...only] = MOVES[prop.kind] || [];
  return !only.length || only.includes(prop.variant) ? count : 1;
}

const FLAT = new Set(['rug', 'pond', 'painting', 'window']);
const SEATS = new Set(['chair', 'sofa', 'armchair', 'bench']);

export const isFlat = prop => FLAT.has(prop.kind);

// Order on screen: the row of the prop's front edge. An actor whose feet are on row y has depth y + 1.
export function propDepth(prop) {
  if (isFlat(prop)) return prop.y - 1000;
  if (!SEATS.has(prop.kind)) return prop.y + prop.h;
  return prop.dir === 'up' && prop.kind !== 'chair' ? prop.y + prop.h + 0.02 : prop.y + 0.5;
}

const sprites = new Map();
const canvases = new Map();

const keyOf = (prop, frame) => {
  const seed = hash(`${prop.kind}:${prop.x}:${prop.y}`);
  return [`${prop.kind}|${prop.variant}|${prop.w}|${prop.h}|${prop.dir}|${seed}|${frame}`, seed];
};

export function propSprite(prop, frame = 0) {
  const [key, seed] = keyOf(prop, frame);
  let sprite = sprites.get(key);
  if (!sprite) {
    const { w = 1, h = 1, dir } = prop;
    const variant = prop.variant ?? undefined;
    sprite = (PAINTERS[prop.kind] || crate)({ w, h, variant, dir, seed, frame });
    sprites.set(key, sprite);
  }
  return sprite;
}

// Sprite as { image, ox, oy, w, h }: draw `image` at (x * 32 - ox, y * 32 - oy).
export function propImage(prop, frame = 0) {
  const [key] = keyOf(prop, frame);
  let made = canvases.get(key);
  if (!made) {
    const { pix, ox, oy } = propSprite(prop, frame);
    made = { image: pixToCanvas(pix), ox, oy, w: pix.w, h: pix.h };
    canvases.set(key, made);
  }
  return made;
}

export function drawProp(ctx, prop, frame = 0) {
  const { image, ox, oy } = propImage(prop, frame);
  ctx.drawImage(image, Math.round(prop.x * TILE) - ox, Math.round(prop.y * TILE) - oy);
}
