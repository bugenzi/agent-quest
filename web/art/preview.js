// Shows every sprite on one page, for checking the art by eye. `?town` shows a full generated map instead.
import { GROUND, TILE, buildLayout } from '../world/layout.js';
import { createRenderer } from '../world/render.js';
import { avatarPix, portrait } from './avatar.js';
import { newCanvas, pixToCanvas } from './canvas.js';
import { WALLS } from './palette.js';
import { PROP_KINDS, VARIANTS, propSprite } from './props.js';
import { drawGround } from './tiles.js';

const page = document.getElementById('page');
const TYPES = ['Explore', 'Plan', 'code-reviewer', 'builder', 'claude-code-guide', 'general-purpose', 'writer', 'runner'];

const person = (id, parentId = null, type = null, extra = {}) => ({
  id, rootId: parentId ? parentId.split('/')[0] : id, parentId, type, kind: parentId ? 'subagent' : 'session', tag: id.split('/').pop(), name: id, via: null, ...extra,
});

function blankMap(w, h) {
  const layout = { w, h, ground: new Uint8Array(w * h), solid: new Uint8Array(w * h), walls: [], props: [], rooms: [], entrance: { x: 2, y: h - 1 }, roomFor: () => layout.rooms[0] };
  const paint = (map, x, y, pw, ph, value) => { for (let j = y; j < y + ph; j++) map.fill(value, j * w + x, j * w + x + pw); };
  return {
    layout,
    floor: (kind, x, y, pw, ph) => paint(layout.ground, x, y, pw, ph, GROUND[kind]),
    face(x, y, pw, color) { layout.walls.push({ x, y, w: pw, side: 'top', color }); paint(layout.solid, x, y, pw, 2, 1); },
    side(side, x, y, ph, color) { layout.walls.push({ x, y, w: ph, side, color }); paint(layout.solid, x, y, 1, ph, 1); },
    front(x, y, pw, color, [from, width]) {
      for (const [at, run] of [[x, from - x], [from + width, x + pw - from - width]]) { layout.walls.push({ x: at, y, w: run, side: 'bottom', color }); paint(layout.solid, at, y, run, 1, 1); }
    },
    put: (kind, x, y, w = 1, h = 1, variant = null, dir) => layout.props.push({ kind, x, y, w, h, variant, room: null, ...(dir && { dir }) }),
    room(id, name, x, y, rw, rh, walled) {
      const room = { id, name, kind: id.split(':')[0], x, y, w: rw, h: rh, walled, style: '', seats: [], stands: [], label: { x: x + rw / 2, y: walled ? y : y - 1 } };
      layout.rooms.push(room);
      return room;
    },
  };
}

function smallRealm() {
  const map = blankMap(40, 26), { layout, floor, face, side, front, put, room } = map;
  floor('path', 17, 12, 13, 2);
  floor('flagstone', 7, 4, 9, 6);
  floor('cave', 17, 4, 11, 8);
  floor('camp', 18, 14, 13, 7);
  floor('planks', 7, 14, 9, 7);
  face(6, 2, 11, 'violet');
  side('left', 6, 2, 10, 'violet');
  side('right', 16, 2, 6, 'violet');
  face(17, 4, 11, 'slate');
  side('left', 17, 4, 8, 'slate');
  side('right', 27, 4, 8, 'slate');
  front(17, 11, 11, 'slate', [21, 5]);
  face(6, 12, 6, 'brown');
  face(14, 12, 2, 'brown');
  side('left', 6, 12, 9, 'brown');
  side('right', 16, 14, 7, 'brown');
  floor('path', 24, 21, 4, 5);

  room('special:web', 'Web portal', 6, 2, 10, 10, true);
  room('special:library', 'Library', 6, 12, 10, 9, true);
  const repo = room('repo:alpha', 'alpha-service', 17, 4, 11, 8, true);
  room('special:lounge', 'Camp', 18, 14, 13, 7, false);
  put('painting', 8, 2, 3, 2, 'map');
  put('window', 12, 2, 3, 2);
  put('rug', 7, 5, 4, 3, 'runes');
  put('globe', 8, 5, 2, 1, 'portal');
  put('desk', 11, 4, 3, 1, 'scrolls');
  put('chair', 12, 5, 1, 1, 'spot', 'up');
  put('lamp', 15, 4);
  put('globe', 14, 7, 1, 1, 'spyglass');
  put('roundTable', 10, 8);
  for (const [x, y, dir] of [[10, 7, 'down'], [9, 8, 'right'], [11, 8, 'left'], [10, 9, 'up']]) put('chair', x, y, 1, 1, null, dir);
  put('coffee', 29, 5, 3, 1);
  put('waterCooler', 32, 5);
  put('aquarium', 30, 8, 2, 1);
  put('serverRack', 33, 8); put('serverRack', 34, 8); put('container', 30, 10, 3, 2, 'blue');
  ['gold', 'iron', 'lumber', 'anvil', 'scaffold', 'runes'].forEach((variant, i) => {
    const x = 18 + (i % 3) * 3, y = i < 3 ? 6 : 9;
    put('desk', x, y, 3, 1, variant);
    put('chair', x + 1, y + 1, 1, 1, 'spot', 'up');
    repo.seats.push({ x: x + 1, y: y + 1, dir: 'up', kind: 'desk' });
  });
  put('bookshelf', 7, 14, 3, 1); put('bookshelf', 10, 14, 2, 1); put('lamp', 13, 14, 1, 1, 'brazier');
  put('rug', 8, 16, 6, 4, 'red');
  put('meetingTable', 9, 17, 4, 2);
  for (const x of [9, 11]) { put('chair', x, 16, 1, 1, null, 'down'); put('chair', x, 19, 1, 1, null, 'up'); }
  put('cabinet', 14, 20, 2, 1, 'chest');
  put('rug', 21, 15, 7, 5, 'hide');
  put('sofa', 23, 15, 3, 1, null, 'down'); put('sofa', 23, 19, 3, 1, null, 'up');
  put('roundTable', 24, 17, 1, 1, 'fire');
  put('armchair', 21, 17, 1, 1, null, 'right'); put('armchair', 27, 17, 1, 1, null, 'left');
  put('pingpong', 29, 15, 2, 3); put('lamp', 18, 14); put('plant', 18, 20, 1, 1, 'flower'); put('plant', 30, 20, 1, 1, 'bush'); put('lamp', 19, 20, 1, 1, 'brazier');
  put('tree', 1, 4, 3, 1, 'oak'); put('tree', 2, 9, 3, 1, 'pine'); put('tree', 0, 13, 3, 1, 'dead'); put('tree', 36, 6, 3, 1, 'autumn'); put('tree', 35, 14, 3, 1, 'pine'); put('tree', 36, 18, 3, 1, 'oak');
  put('pond', 8, 22, 6, 4); put('bench', 16, 23, 2, 1); put('sign', 22, 23); put('rock', 30, 24); put('plant', 3, 16, 1, 1, 'wildflowers'); put('plant', 2, 19, 1, 1, 'shrub'); put('plant', 29, 23, 1, 1, 'wildflowers');
  return layout;
}

const actor = (agent, x, y, extra = {}) => ({ id: agent.id, agent, x, y, dir: 'down', moving: false, step: 0, seated: false, room: '', status: 'working', bubble: null, alpha: 1, scale: agent.parentId ? 0.85 : 1, ...extra });

function smallSim() {
  const list = [
    actor(person('ABC-101', null, null, { via: 'terminal' }), 19, 7, { dir: 'up', seated: true }),
    actor(person('ABC-101/find usages', 'ABC-101', 'Explore'), 22, 7, { dir: 'up', seated: true, bubble: { text: 'Read router.js', kind: 'tool' } }),
    actor(person('ABC-101/write tests', 'ABC-101', 'builder'), 19, 10, { dir: 'up', seated: true }),
    actor(person('ABC-101/check it', 'ABC-101', 'code-reviewer'), 25, 7, { dir: 'up', seated: true }),
    actor(person('Fix login', null, null, { via: 'app' }), 22, 11, { dir: 'right', status: 'talking', bubble: { text: 'Can you check why the login test fails on the second run?', kind: 'msg' } }),
    actor(person('Payment page', null, null, { via: 't3' }), 24, 11, { dir: 'left', status: 'talking' }),
    actor(person('Read the docs'), 12, 5, { dir: 'up', seated: true }),
    actor(person('Tea break'), 23, 15, { seated: true, status: 'idle' }),
    actor(person('Tea break/plan', 'Tea break', 'Plan'), 24, 15, { seated: true, status: 'idle' }),
    actor(person('Chat a'), 21, 17, { dir: 'right', seated: true, status: 'idle' }),
    actor(person('Chat b'), 27, 17, { dir: 'left', seated: true, status: 'idle' }),
    actor(person('Notes'), 9, 16, { seated: true }),
    actor(person('Weekly review'), 11, 19, { dir: 'up', seated: true }),
    actor(person('Weekly review/docs', 'Weekly review', 'claude-code-guide'), 11, 16, { seated: true }),
    actor(person('walker-1'), 17, 12, { moving: true, dir: 'right' }),
    actor(person('walker-1/scout', 'walker-1', 'Explore'), 15, 12, { moving: true, dir: 'right' }),
    actor(person('walker-2'), 26, 22, { moving: true, dir: 'up' }),
    actor(person('table n'), 10, 7, { seated: true }), actor(person('table w'), 9, 8, { dir: 'right', seated: true }),
    actor(person('table e'), 11, 8, { dir: 'left', seated: true }), actor(person('table s'), 10, 9, { dir: 'up', seated: true }),
  ];
  const talks = [
    { id: 't1', from: 'ABC-101', to: 'ABC-101/write tests', kind: 'spawn', text: '', progress: 0.3, walk: false },
    { id: 't2', from: 'Fix login', to: 'Payment page', kind: 'msg', text: '', progress: 0.6, walk: true },
    { id: 't3', from: 'Weekly review/docs', to: 'ABC-101', kind: 'report', text: '', progress: 0.1, walk: false },
    { id: 't4', from: 'Read the docs', to: 'Tea break', kind: 'msg', text: '', progress: 0.5, walk: false },
  ];
  return {
    actors: new Map(list.map(a => [a.id, a])), talks,
    tick(dt) {
      for (const talk of talks) talk.progress = (talk.progress + dt / 4) % 1;
      for (const [id, lead] of [['walker-1', 0], ['walker-1/scout', 1.6]]) {
        const a = this.actors.get(id);
        a.turn = ((a.turn ?? 24 - lead) + dt * 3) % 24;
        const back = a.turn > 12;
        Object.assign(a, { x: 17 + (back ? 24 - a.turn : a.turn), dir: back ? 'left' : 'right', step: a.step + dt * 7 });
      }
      const up = this.actors.get('walker-2');
      up.turn = ((up.turn ?? 0) + dt * 2) % 6;
      Object.assign(up, { y: up.turn < 3 ? 25 - up.turn : 19 + up.turn, dir: up.turn < 3 ? 'up' : 'down', step: up.step + dt * 7 });
    },
  };
}

function bigTown() {
  const names = ['almanac', 'bakery', 'compass', 'docs', 'engine', 'ferry', 'garden', 'house-rules', 'importer', 'jobs', 'kernel', 'ledger'];
  const places = names.map((name, i) => ({ id: `repo:${name}`, kind: 'repo', name, district: null, weight: 120 / (i + 1), last: 0 }))
    .concat(['github', 'linear', 'sentry', 'figma', 'slack'].map((name, i) => ({ id: `service:${name}`, kind: 'service', name, district: null, weight: 9 - i, last: 0 })));
  const layout = buildLayout(places);
  const seats = layout.rooms.flatMap(r => r.seats.map(s => ({ ...s, room: r.id })));
  const list = seats.filter((_, i) => i % 2 === 0).slice(0, 150).map((s, i) => {
    const root = `s${Math.floor(i / 4)}`;
    const agent = i % 4 ? person(`${root}/${TYPES[i % 8]} ${i}`, root, TYPES[i % 8]) : person(root, null, null, { tag: `ABC-${100 + i}`, via: ['terminal', 'app', 't3'][i % 3] });
    return actor(agent, s.x, s.y, { dir: s.dir, seated: true, status: i % 5 === 1 ? 'idle' : i % 11 === 2 ? 'talking' : 'working', bubble: i % 7 === 0 ? { text: 'Edit layout.js', kind: 'tool' } : null });
  });
  const talks = [1, 9, 22, 40].map((n, i) => ({ id: `t${n}`, from: list[n]?.id, to: list[(n * 7 + 5) % list.length]?.id, kind: ['spawn', 'msg', 'report', 'msg'][i], text: '', progress: 0.2 * i, walk: false }));
  return { layout, sim: { actors: new Map(list.map(a => [a.id, a])), talks, tick(dt) { for (const t of talks) t.progress = (t.progress + dt / 4) % 1; } } };
}

function stage(layout, sim, { w, h, zoom, x, y, selectedId = null, mini = false }) {
  const box = document.createElement('div');
  box.className = 'scene';
  Object.assign(box.style, { width: `${w}px`, height: `${h}px` });
  const canvas = document.createElement('canvas');
  box.append(canvas);
  page.append(box);
  const renderer = createRenderer(canvas, layout);
  if (zoom) Object.assign(renderer.camera, { x, y, zoom });
  let small = null, hoverId = null, chosen = selectedId, drag = null;
  if (mini) { small = document.createElement('canvas'); small.className = 'mini'; box.append(small); }
  canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; chosen = renderer.actorAt(e.offsetX, e.offsetY)?.id ?? null; });
  addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('pointermove', e => {
    if (drag) { renderer.panBy(e.clientX - drag[0], e.clientY - drag[1]); drag = [e.clientX, e.clientY]; } else hoverId = renderer.actorAt(e.offsetX, e.offsetY)?.id ?? null;
  });
  canvas.addEventListener('wheel', e => { e.preventDefault(); renderer.zoomBy(Math.exp(-e.deltaY * 0.002), e.offsetX, e.offsetY); }, { passive: false });
  box.stage = { renderer, sim };
  let last = performance.now(), spent = 0, frames = 0;
  const loop = now => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    sim.tick(dt);
    const from = performance.now();
    renderer.draw(sim, { nowMs: Date.now(), selectedId: chosen, hoverId, dtSeconds: dt });
    if (small) renderer.drawMinimap(small, sim);
    spent += performance.now() - from;
    if (++frames === 60) { box.dataset.frameMs = (spent / frames).toFixed(2); spent = frames = 0; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return renderer;
}

function sheet(background, items) {
  const box = document.createElement('section');
  box.className = 'sheet';
  box.style.background = background;
  for (const { canvas, name, scale = 2 } of items) {
    const figure = document.createElement('figure');
    Object.assign(canvas.style, { width: `${canvas.width * scale}px`, height: `${canvas.height * scale}px` });
    figure.append(canvas);
    if (name) { const caption = document.createElement('figcaption'); caption.textContent = name; figure.append(caption); }
    box.append(figure);
  }
  page.append(box);
}

function propSheet() {
  const size = { desk: [3, 1], sofa: [3, 1], roundTable: [2, 1], meetingTable: [4, 2], bookshelf: [3, 1], rug: [4, 3], whiteboard: [2, 1], painting: [2, 2], window: [3, 2], coffee: [3, 1], cabinet: [2, 1], pingpong: [2, 3], container: [3, 2], globe: [2, 2], aquarium: [2, 1], tree: [3, 1], pond: [8, 5], bench: [2, 1] };
  const facing = { chair: ['up', 'down', 'right'], sofa: ['down', 'up'], armchair: ['down', 'up', 'right'] };
  return PROP_KINDS.flatMap(kind => (VARIANTS[kind] || [undefined]).flatMap(variant => (facing[kind] || [undefined]).map(dir => {
    const [w, h] = size[kind] || [1, 1];
    const { pix } = propSprite({ kind, variant, dir, w, h, x: 3, y: 5 });
    return { canvas: pixToCanvas(pix), name: [kind, variant, dir].filter(Boolean).join(' ') };
  })));
}

function groundSheet() {
  return Object.keys(GROUND).map(name => {
    const { layout, floor } = blankMap(6, 4);
    floor(name, 0, 0, 6, 4);
    const canvas = newCanvas(6 * TILE, 4 * TILE);
    drawGround(canvas.getContext('2d'), layout);
    return { canvas, name, scale: 1 };
  });
}

function wallSheet() {
  return Object.keys(WALLS).map(color => {
    const { layout, floor, face, side, front } = blankMap(6, 5);
    floor('cave', 0, 0, 6, 5);
    face(1, 1, 4, color);
    side('left', 0, 1, 3, color);
    side('right', 5, 1, 3, color);
    front(0, 4, 6, color, [3, 2]);
    const canvas = newCanvas(6 * TILE, 5 * TILE);
    drawGround(canvas.getContext('2d'), layout);
    return { canvas, name: color, scale: 1 };
  });
}

function crowd() {
  return Array.from({ length: 24 }, (_, i) => (i % 3 === 2 ? person(`p${i - 1}/kid`, `p${i - 1}`, TYPES[(i / 3 | 0) % 8]) : person(`p${i}`)));
}

function avatarSheet() {
  const poses = ['down', 'right', 'up', 'left'].flatMap(dir => ['stand', 'strideA', 'strideB', 'sit'].map(pose => [dir, pose])).concat([['up', 'workA'], ['up', 'workB']]);
  return crowd().map((agent, n) => {
    const canvas = newCanvas(poses.length * 32, 48), ctx = canvas.getContext('2d');
    poses.forEach(([dir, pose], i) => ctx.drawImage(pixToCanvas(avatarPix(agent, dir, pose, { tool: ['pick', 'axe', 'hammer', 'staff'][n % 4], loaded: pose.startsWith('stride') })), i * 32, 0));
    return { canvas, name: agent.type || '' };
  });
}

if (new URLSearchParams(location.search).has('town')) {
  const { layout, sim } = bigTown();
  stage(layout, sim, { w: innerWidth - 60, h: innerHeight - 60, mini: true });
} else {
  const layout = smallRealm(), sim = smallSim();
  stage(layout, sim, { w: 1180, h: 760, zoom: 1.5, x: 19, y: 12, selectedId: 'ABC-101', mini: true });
  stage(layout, sim, { w: 560, h: 360 });
  stage(layout, sim, { w: 560, h: 360, zoom: 3, x: 22, y: 9 });
  sheet('#f1e2d4', propSheet());
  sheet('#ffffff', groundSheet());
  sheet('#d2edd4', wallSheet());
  sheet('#94a4a9', avatarSheet());
  sheet('#ffffff', crowd().flatMap((agent, i) => [{ canvas: portrait(agent, 64), scale: 0.5 }, ...(i < 5 ? [{ canvas: portrait(agent, 168), scale: 1 }] : [])]));
  page.lastChild.querySelectorAll('canvas').forEach(c => c.classList.add('face'));
}
