import { hash } from './brush.js';
import { newCanvas, pixToCanvas } from './canvas.js';
import { CELL, drawFigure } from './avatar/figure.js';
import { lookFor } from './avatar/look.js';
import { Pix } from './pix.js';

export { HAIR_STYLES } from './avatar/hair.js';
export { lookFor, CELL };

const MAX_AGENTS = 400;
const sheets = new Map();

// `labour` is { tool, struck } while somebody works at a site.
export function poseOf({ step = 0, moving = false, seated = false, labour = null }) {
  if (labour) return labour.struck ? 'workB' : 'workA';
  if (seated) return 'sit';
  if (!moving) return 'stand';
  return ['stand', 'strideA', 'stand', 'strideB'][Math.floor(step) % 4];
}

export function avatarPix(agent, dir, pose, { blink = false, halo = null, tool = 'pick', loaded = false, ...changes } = {}) {
  const pix = drawFigure({ ...lookFor(agent), ...changes }, dir === 'left' ? 'right' : dir, pose, { blink, tool, loaded });
  if (halo) pix.outline(halo);
  return dir === 'left' ? new Pix(pix.w, pix.h).blit(pix, 0, 0, { flip: true }) : pix;
}

// Frames are painted on first use. The least recently used agents are dropped, so that a long
// replay over thousands of agents does not keep all their sprites.
function frameFor(agent, dir, pose, { blink = false, halo = null, tool = 'pick', loaded = false } = {}) {
  const key = `${agent.id}|${agent.rootId}|${agent.type}`;
  let sheet = sheets.get(key);
  if (sheet) sheets.delete(key);
  else sheet = new Map();
  sheets.set(key, sheet);
  if (sheets.size > MAX_AGENTS) sheets.delete(sheets.keys().next().value);
  const name = `${dir}|${pose}|${blink}|${halo}|${tool}|${loaded}`;
  if (!sheet.has(name)) sheet.set(name, pixToCanvas(avatarPix(agent, dir, pose, { blink, halo, tool, loaded })));
  return sheet.get(name);
}

// (x, y) is the point between the feet, in the pixels of ctx.
export function drawAvatar(ctx, agent, { dir = 'down', step = 0, moving = false, seated = false, blink = false, halo = null, labour = null }, x, y, scale = 1) {
  const image = frameFor(agent, dir, poseOf({ step, moving, seated, labour }), { blink, halo, tool: labour?.tool, loaded: moving && agent.kind === 'subagent' });
  ctx.drawImage(image, Math.round(x - CELL.cx * scale), Math.round(y - CELL.foot * scale), Math.round(CELL.w * scale), Math.round(CELL.h * scale));
}

const BACKDROPS = [['#4a5a78', '#232a3c'], ['#7a4a3e', '#38211f'], ['#4c6b45', '#22321f'], ['#7d6535', '#3a2c17'], ['#5d4a7c', '#2a203b'], ['#3f6d74', '#1c3237'], ['#6d5a50', '#2f2622']];

// Head and shoulders. Art pixels keep a whole-number size, so the crop changes a little with sizePx.
export function paintPortrait(ctx, agent, sizePx, { blink = false, lift = 0 } = {}) {
  const [near, far] = BACKDROPS[hash(`family:${agent.rootId}`) % BACKDROPS.length];
  const scale = Math.max(1, Math.round(sizePx / 31));
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = far;
  ctx.fillRect(0, 0, sizePx, sizePx);
  ctx.fillStyle = near;
  for (let row = 0; row * scale < sizePx; row++) {
    const half = Math.round(Math.sqrt(Math.max(0, 1 - ((row - 13) / 17) ** 2)) * 14) * scale;
    ctx.fillRect(Math.round(sizePx / 2 - half), row * scale, half * 2, scale);
  }
  const middle = agent.kind === 'subagent' ? 27 : 24;
  const image = frameFor(agent, 'down', 'stand', { blink });
  ctx.drawImage(image, Math.round(sizePx / 2 - CELL.cx * scale), Math.round(sizePx / 2 - middle * scale) - lift * scale, CELL.w * scale, CELL.h * scale);
}

export function portrait(agent, sizePx) {
  const canvas = newCanvas(sizePx, sizePx);
  paintPortrait(canvas.getContext('2d'), agent, sizePx);
  return canvas;
}
