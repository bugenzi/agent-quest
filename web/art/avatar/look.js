import { hash, pick, random } from '../brush.js';
import { RAMP, TEAMS } from '../palette.js';
import { HAIR_STYLES } from './hair.js';

const HUMAN = [
  ['#ffe9d9', '#fbd0b4', '#eaa98a'], ['#ffdcc0', '#f6bf98', '#dd976f'], ['#f7cba2', '#e6aa7a', '#c5835a'],
  ['#dea77d', '#c78a60', '#a26947'], ['#bd8661', '#a36d4b', '#7e4f3b'], ['#9c6a52', '#82543f', '#613d35'],
];
const GREEN = [
  ['#b9e279', '#8dc24f', '#5f9136'], ['#a3cf6c', '#75aa45', '#4d7c32'], ['#cade8c', '#a2bd5c', '#728b3c'], ['#94c48c', '#669c64', '#456f4b'],
];
export const SKIN = [...HUMAN, ...GREEN];
export const isGreen = skin => skin >= HUMAN.length;

export const HAIR_COLORS = [
  ['#5b5262', '#3b3340', '#2a232e'], ['#7a5648', '#573a35', '#3f2a2b'], ['#a4714f', '#80523d', '#5f3b32'], ['#c08a58', '#9a6843', '#744b36'],
  ['#e0713f', '#b84c2c', '#873524'], ['#ffdc8c', '#eebb62', '#c78f45'], ['#eef0f7', '#ccd3e3', '#9ea8c0'], ['#ffb3d0', '#f883b0', '#cf5c90'],
  ['#8fc6ff', '#5a9be6', '#3f73bb'], ['#c3a4f5', '#9a78dc', '#7455b3'], ['#8fe0cc', '#56bba7', '#3a9087'],
];

const SILVER = 6;                  // the colours after this one are dyed

// Colours of a clan. Each root agent owns one, so a chief and all its peons match.
export const TOP_COLORS = TEAMS;

const PEON_TOPS = ['tunic', 'vest', 'strap', 'tunic', 'vest'];
const CHIEF_TOPS = ['plate', 'mail', 'robe', 'tunic', 'mail'];
const BOTTOMS = [RAMP.bark, RAMP.brown, RAMP.stone, RAMP.wood, RAMP.slate];
const SHOES = [RAMP.bark, RAMP.brown, RAMP.wood, RAMP.stone];
const PADS = [RAMP.iron, RAMP.gold, RAMP.bark, RAMP.slate];

const JOBS = [
  [/explore|search|find|scout/, 'hood'],
  [/plan|architect|design|art/, 'feather'],
  [/review|critic|judge|audit|verif|test|check|qa/, 'helm'],
  [/research|doc|guide|teach|learn/, 'wizard'],
  [/build|implement|code|develop|engineer|fix|factory/, 'miner'],
];
const OTHER_JOBS = ['bandana', 'furcap', 'horned', 'tuft'];

function jobFor(type) {
  if (!type || type === 'general-purpose') return 'bandana';
  const name = type.toLowerCase();
  const known = JOBS.find(([re]) => re.test(name));
  return known ? known[1] : OTHER_JOBS[hash(name) % OTHER_JOBS.length];
}

// Sessions are chiefs with cape and shoulder pads, human or green. Sub-agents are small green peons.
export function lookFor(agent) {
  const rand = random(hash(agent.id));
  const sub = agent.kind === 'subagent';
  const natural = rand() < 0.78;
  const hair = pick(rand, HAIR_STYLES);
  const hairColor = natural ? pick(rand, [0, 0, 1, 1, 2, 3, 4, 5]) : SILVER + Math.floor(rand() * 5);
  const green = sub || rand() < 0.4;
  return {
    hair,
    hairColor,
    skin: green ? HUMAN.length + Math.floor(rand() * GREEN.length) : Math.floor(rand() * HUMAN.length),
    top: pick(rand, sub ? PEON_TOPS : CHIEF_TOPS),
    topColor: TOP_COLORS[hash(`family:${agent.rootId}`) % TOP_COLORS.length],
    bottom: pick(rand, BOTTOMS),
    skirt: rand() < 0.22,
    shoes: pick(rand, SHOES),
    eyewear: rand() < 0.24 ? pick(rand, ['patch', 'goggles', 'paint']) : null,
    beard: !green && rand() < 0.4 && hairColor <= SILVER ? pick(rand, ['full', 'full', 'stubble', 'moustache']) : null,
    extra: sub ? null : pick(rand, [null, null, null, 'horned', 'crown', 'circlet', 'plume']),
    badge: sub,
    job: sub ? jobFor(agent.type) : null,
    chief: !sub,
    pads: pick(rand, PADS),
    load: sub ? pick(rand, ['gold', 'wood', 'stone', 'gold']) : null,
  };
}
