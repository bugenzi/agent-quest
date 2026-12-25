import { t } from '../strings.js';
import { h, face, renderIfChanged } from './dom.js';
import { createBust } from './bust.js';
import { icon } from './icons.js';
import { buildFeed } from './feed.js';
import { clockTime, stamp, count } from './format.js';
import { callName, livingIn } from './people.js';

export function createBodies(api) {
  const texts = new Map();
  const open = new Set();
  return {
    open,
    texts,
    toggle(id, redraw) {
      if (!open.delete(id)) {
        open.add(id);
        if (!texts.has(id)) {
          api.body(id).then(r => texts.set(id, r.text), () => texts.set(id, t('card.bodyFailed'))).then(redraw);
        }
      }
      redraw();
    },
  };
}

// The command bar: who is selected, from the portrait in the corner to the orders you can give.
export function createCard(root, { orders, api, agents, placeName, statusOf, onClose, onFollow, onReplay, onSelect }) {
  const bodies = createBodies(api);
  let agentId = null;
  let events = [];
  let known = new Set();
  let now = Infinity;
  let following = false;
  const bust = createBust();
  const rank = h('p', { class: 'unit-status', role: 'status' });
  const head = h('div', { class: 'unit-info' });
  const feed = h('ol', { class: 'feed' });
  root.setAttribute('aria-label', t('card.label'));
  root.append(h('div', { class: 'unit-portrait' }, bust.canvas, rank), head,
    h('div', { class: 'unit-feed' }, h('h3', { class: 'section-title' }, t('card.feed')), feed));

  const order = (key, name, label, run, props = {}) => h('button', {
    class: 'order', 'data-key': key, title: t(label), onclick: run, ...props,
  }, icon(name, 22), h('span', {}, t(`order.${key}`)));

  function drawOrders(agent) {
    renderIfChanged(orders, JSON.stringify([agentId, following]), () => [
      order('follow', 'follow', following ? 'card.following' : 'card.follow', onFollow, { 'aria-pressed': String(following), disabled: !agent }),
      order('replay', 'play', 'card.replay', () => onReplay(agents.get(agent.rootId) ?? agent), { disabled: !agent }),
      order('close', 'close', 'card.close', onClose, { disabled: !agent }),
    ]);
  }

  function add(list) {
    for (const event of list) {
      if (known.has(event.id) || (event.a !== agentId && event.o !== agentId)) continue;
      known.add(event.id);
      events.push(event);
    }
    events.sort((a, b) => a.t - b.t);
  }

  function talkItem({ event, incoming, otherId }) {
    const other = agents.get(otherId);
    const name = other ? callName(other) : t('card.someone');
    const [received, sent] = { spawn: ['card.briefedBy', 'card.spawned'], file: ['card.fileFrom', 'card.fileTo'] }[event.k] ?? ['card.from', 'card.sentTo'];
    const key = incoming ? received : sent;
    const expanded = bodies.open.has(event.id);
    return h('li', { class: `feed-talk kind-${event.k}` },
      h('button', { class: 'other', 'aria-label': other?.name ?? name, disabled: !other, onclick: () => onSelect(otherId) }, face(other, 28)),
      h('button', { class: 'bubble', 'data-key': event.id, 'aria-expanded': String(expanded), title: t('card.readAll'), onclick: () => bodies.toggle(event.id, draw) },
        h('span', { class: 'meta' }, h('strong', {}, t(key, { name })), h('time', {}, clockTime(event.t))),
        h('span', { class: expanded ? 'full' : 'short' }, expanded ? bodies.texts.get(event.id) ?? t('card.loading') : event.s)));
  }

  function item(entry) {
    if (entry.type === 'talk') return talkItem(entry);
    if (entry.type === 'activity') {
      const place = entry.place ? placeName(entry.place) : null;
      const n = entry.events.length;
      const title = place ? t(n > 1 ? 'card.toolSteps' : 'card.toolStep', { n, place }) : t(n > 1 ? 'card.deskSteps' : 'card.deskStep', { n });
      return h('li', { class: 'feed-activity' },
        h('span', { class: 'meta' },
          h('strong', {}, title),
          h('time', {}, clockTime(entry.events[0].t))),
        h('ul', {}, entry.events.slice(0, 3).map(e => h('li', {}, e.s))));
    }
    const { event } = entry;
    const expanded = bodies.open.has(event.id);
    return h('li', { class: `feed-${entry.type}` },
      h('button', { class: 'bubble', 'data-key': event.id, 'aria-expanded': String(expanded), title: t('card.readAll'), onclick: () => bodies.toggle(event.id, draw) },
        h('span', { class: 'meta' }, h('strong', {}, t(entry.type === 'prompt' ? 'card.you' : 'card.said')), h('time', {}, clockTime(event.t))),
        h('span', { class: expanded ? 'full' : 'short' }, expanded ? bodies.texts.get(event.id) ?? t('card.loading') : event.s)));
  }

  function fact(label, value) {
    return [h('dt', {}, label), h('dd', {}, value)];
  }

  function draw() {
    const agent = agents.get(agentId);
    drawOrders(agent);
    root.classList.toggle('nobody', !agent);
    bust.show(agent, agent && statusOf(agentId));
    if (!agent) {
      rank.textContent = '';
      renderIfChanged(head, 'nobody', () => [h('h2', {}, t('card.nobody')), h('p', { class: 'muted' }, t('card.pick'))]);
      renderIfChanged(feed, 'nobody', () => []);
      return;
    }
    const status = statusOf(agentId) ?? 'away';
    rank.className = `unit-status is-${status}`;
    rank.textContent = t(`status.${status}`);
    const past = events.filter(e => e.t <= now);
    const tools = past.filter(e => e.k === 'tool' && e.a === agentId).length;
    const area = livingIn(agent, past);
    renderIfChanged(head, JSON.stringify([agentId, area, agent.sent, agent.received, agent.tools, tools]), () => [
      h('h2', { title: agent.name }, agent.name),
      h('dl', { class: 'facts' },
        fact(t('card.type'), agent.kind === 'session' ? t('card.session') : t('card.peon', { type: agent.type ?? t('card.unknown') })),
        fact(t('card.model'), agent.model ?? t('card.unknown')),
        fact(t('card.area'), placeName(area)),
        fact(t('card.started'), stamp(agent.start)),
        fact(t('card.tools'), count(agent.tools)),
        fact(t('card.messages'), t('card.sentReceived', { sent: agent.sent, received: agent.received }))),
    ]);
    const entries = buildFeed(past, agentId).slice(0, 80);
    const signature = JSON.stringify([agentId, past.length, past.at(-1)?.id, [...bodies.open].map(id => [id, bodies.texts.has(id)])]);
    renderIfChanged(feed, signature, () => (entries.length ? entries.map(item) : h('li', { class: 'muted empty' }, t('card.feedEmpty'))));
  }

  return {
    async show(id) {
      agentId = id;
      events = [];
      known = new Set();
      feed.dataset.signature = '';
      feed.replaceChildren();
      feed.scrollTop = 0;
      draw();
      const result = await api.events({ agent: id, limit: 2000 });
      if (agentId === id) {
        add(result.events);
        draw();
      }
    },
    hide() {
      agentId = null;
      draw();
    },
    add,
    update(time, isFollowing) {
      now = time;
      following = isFollowing;
      draw();
    },
  };
}
