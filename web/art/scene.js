import { drawAvatar } from './avatar.js';
import { hash } from './brush.js';
import { pixToCanvas } from './canvas.js';
import { SHADOW } from './palette.js';
import { Pix } from './pix.js';
import { framesOf, propDepth, propImage } from './props.js';
import { TILE } from '../world/layout.js';

// Art pixels from the lower edge of a tile up to the soles of an actor on it.
const STAND_UP = 4;
const SEAT_UP = 8;

// Sub-agents have scale 0.85 in the simulation. Their sprite is already drawn that small, so only the
// spawn pop is applied as a real scale.
export const spriteScale = actor => actor.scale / (actor.agent.kind === 'subagent' ? 0.85 : 1);

export const feetOf = actor => ({ x: (actor.x + 0.5) * TILE, y: (actor.y + 1) * TILE - (actor.seated ? SEAT_UP : STAND_UP) });

// Whoever works at a site stands with the back to us. Name tags leave room for the raised tool.
const swings = actor => actor.seated && actor.dir === 'up' && actor.status === 'working';

export const heightOf = actor => (actor.agent.kind === 'subagent' ? 31 : 35) - (actor.seated ? 3 : 0) + (swings(actor) ? 15 : 0);

const actorDepth = actor => actor.y + 1 + (actor.seated ? 0.01 : 0);

// Props must already be sorted by depth. Actors are sorted here, then both lists are merged.
export function depthOrder(props, actors) {
  const people = [...actors].sort((a, b) => actorDepth(a) - actorDepth(b) || (a.id < b.id ? -1 : 1));
  const out = [];
  let i = 0;
  for (const prop of props) {
    const depth = propDepth(prop);
    while (i < people.length && actorDepth(people[i]) < depth) out.push({ actor: people[i++] });
    out.push({ prop });
  }
  while (i < people.length) out.push({ actor: people[i++] });
  return out;
}

// Which tool fits which work site, and how long one swing takes.
const TOOLS = { lumber: 'axe', anvil: 'hammer', scaffold: 'hammer', runes: 'staff', scrolls: 'staff' };
const SWING_MS = 820;

function labourOf(actor, site, timeMs) {
  if (!site || !swings(actor)) return null;
  const at = ((timeMs + hash(actor.id) % SWING_MS) % SWING_MS) / SWING_MS;
  return { tool: TOOLS[site] || 'pick', struck: at > 0.62 };
}

const rings = new Map();

// The ring on the ground around whoever is selected, or around everyone of one chat.
function ringImage(color, filled = false) {
  const key = `${color}|${filled}`;
  if (!rings.has(key)) {
    const pix = new Pix(34, 16).ellipse(0, 0, 34, 16, '#1c1218a0').ellipse(1, 1, 32, 14, color);
    for (let y = 3; y < 13; y++) for (let x = 3; x < 31; x++) if (Math.hypot((x - 16.5) / 14, (y - 7.5) / 5) < 1) pix.data[(y * 34 + x) * 4 + 3] = filled ? 90 : 0;
    rings.set(key, pixToCanvas(pix));
  }
  return rings.get(key);
}

let shade = null;
const shadeImage = () => (shade ||= pixToCanvas(new Pix(20, 8).ellipse(0, 0, 20, 8, SHADOW)));

const FRAME_MS = { serverRack: 170, aquarium: 420, pond: 900, globe: 130, lamp: 150, coffee: 170, roundTable: 150, desk: 260 };

export function frameOf(prop, timeMs) {
  const count = framesOf(prop);
  return count > 1 ? Math.floor(timeMs / FRAME_MS[prop.kind] + prop.x * 3 + prop.y) % count : 0;
}

// `to` maps art pixels to device pixels: { scale, x, y }.
export function paintProp(ctx, prop, to, timeMs) {
  const { image, ox, oy, w, h } = propImage(prop, frameOf(prop, timeMs));
  ctx.drawImage(image, Math.round(to.x + (prop.x * TILE - ox) * to.scale), Math.round(to.y + (prop.y * TILE - oy) * to.scale), Math.round(w * to.scale), Math.round(h * to.scale));
}

// `site` is the kind of work site the actor's seat belongs to, if any.
export function paintActor(ctx, actor, to, timeMs, halo, site = null, crew = null) {
  const size = spriteScale(actor);
  if (actor.alpha <= 0 || size < 0.03) return;
  const feet = feetOf(actor), scale = to.scale * size;
  const x = Math.round(to.x + feet.x * to.scale), y = Math.round(to.y + feet.y * to.scale);
  ctx.globalAlpha = Math.min(1, actor.alpha);
  const labour = labourOf(actor, site, timeMs);
  if (halo || crew) ctx.drawImage(ringImage(halo ?? crew, !halo), Math.round(x - 17 * scale), Math.round(y - 9 * scale), Math.round(34 * scale), Math.round(16 * scale));
  if (!actor.seated || labour) ctx.drawImage(shadeImage(), Math.round(x - 10 * scale), Math.round(y - 5 * scale), Math.round(20 * scale), Math.round(8 * scale));
  const blink = (timeMs + hash(actor.id) % 4000) % 4200 < 130;
  drawAvatar(ctx, actor.agent, { ...actor, blink, halo, labour }, x, y, scale);
  ctx.globalAlpha = 1;
}
