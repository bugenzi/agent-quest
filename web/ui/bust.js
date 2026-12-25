import { h } from './dom.js';

let paint = null;

export function setBustPainter(painter) {
  paint = painter;
}

// The big portrait in the corner. It breathes and blinks, and it moves faster while its owner talks.
export function createBust() {
  const canvas = h('canvas', { class: 'bust', 'aria-hidden': 'true' });
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let drawn = '';
  return {
    canvas,
    show(agent, status) {
      const size = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1));
      if (!size || !paint) return;
      const now = performance.now();
      const blink = !still.matches && now % 3800 < 240;
      const lift = !still.matches && now % (status === 'talking' ? 500 : 1800) < (status === 'talking' ? 250 : 900) ? 1 : 0;
      const wanted = [agent?.id, agent?.rootId, size, blink, lift].join('|');
      if (wanted === drawn) return;
      drawn = wanted;
      canvas.width = canvas.height = size;
      if (agent) paint(canvas.getContext('2d'), agent, size, { blink, lift });
    },
  };
}
