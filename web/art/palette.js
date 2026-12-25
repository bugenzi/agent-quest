// Every colour of the realm. Materials are ramps from light to dark: [shine, light, base, shade, deep].

export const INK = '#241b26';
export const SHADOW = '#140e1c58';

export const RAMP = {
  white: ['#ffffff', '#f4f1e6', '#e0dccd', '#b9b4a6', '#8b8579'],
  bone: ['#fbf3d9', '#e9dcb4', '#cfbd8d', '#a08d62', '#6f5f44'],
  iron: ['#dbe3e8', '#a9b6c0', '#7e8c99', '#586472', '#3a4350'],
  slate: ['#a3a2a8', '#827f88', '#656269', '#49464f', '#322f39'],
  stone: ['#c9c3b4', '#a8a091', '#857d70', '#625b52', '#443e3a'],
  wood: ['#e2b478', '#c08f54', '#9a6c3b', '#73492a', '#4f2f20'],
  bark: ['#a87c50', '#83593a', '#65422c', '#4a2e22', '#33201c'],
  gold: ['#fff6b8', '#ffdc58', '#eeb02b', '#b87718', '#7a4a16'],
  ember: ['#fff0a0', '#ffc044', '#f8822a', '#cf4a1e', '#8a2a1c'],
  leaf: ['#b4d95e', '#86b93f', '#5f9632', '#43742c', '#2e5528'],
  pine: ['#7fae5c', '#558a45', '#3b6d3b', '#2a5232', '#1e3c2a'],
  autumn: ['#ffd368', '#eba23c', '#cc742a', '#994c22', '#69321f'],
  dead: ['#a9998a', '#85766b', '#66584f', '#4a3e3a', '#342b2a'],
  frost: ['#f2fdff', '#c0ecf8', '#86cbe6', '#5597c0', '#376a94'],
  arcane: ['#fbe0ff', '#dc9cf8', '#b063e4', '#7b3cb2', '#51277c'],
  fel: ['#eaffb0', '#b2f25c', '#72cf38', '#43962c', '#2a6426'],
  red: ['#ff9a80', '#e85a46', '#c23530', '#8e2328', '#5e1a22'],
  blue: ['#a6d2ff', '#5c9cec', '#3370c8', '#234f98', '#1b386c'],
  teal: ['#a8f0de', '#5accb4', '#309c8a', '#217068', '#1a4d4c'],
  purple: ['#dcb6ff', '#a878ea', '#7c4ac4', '#583294', '#3c2368'],
  yellow: ['#fff1a0', '#ffd84c', '#eab02c', '#b87a1e', '#7c4c1a'],
  orange: ['#ffc88a', '#ff9a44', '#e87022', '#ac4a1a', '#742f18'],
  green: ['#a4ee84', '#5fca54', '#38983e', '#266c34', '#1c4b2a'],
  pink: ['#ffc8e2', '#f688bc', '#d65496', '#9c366e', '#6a254c'],
  grey: ['#d6d3d0', '#a9a5a4', '#7f7a7c', '#5a565c', '#3e3a42'],
  sky: ['#dcf8ff', '#8fe0f6', '#48b8e0', '#2c84b0', '#205c80'],
  brown: ['#d8a070', '#ac7448', '#835030', '#5e3624', '#40241c'],
};

// Colours that a family of agents can carry, like the players of a strategy game.
export const TEAMS = ['red', 'blue', 'teal', 'purple', 'yellow', 'orange', 'green', 'pink', 'grey', 'sky', 'pine', 'brown'];

// Walls around a place. `cap` is the top seen from above, `face` the front. `build` decides how they are drawn.
export const WALLS = {
  slate: { build: 'rock', cap: '#8d8890', face: '#66616b', low: '#4c4852', trim: '#2d2932' },
  basalt: { build: 'rock', cap: '#6b5a5e', face: '#4e3f46', low: '#3b2f37', trim: '#251c25' },
  frost: { build: 'rock', cap: '#d6eef8', face: '#7fb0d0', low: '#5e8db4', trim: '#335573' },
  violet: { build: 'rock', cap: '#a08cc0', face: '#6f5a96', low: '#544376', trim: '#30264a' },
  sandstone: { build: 'brick', cap: '#e8cc94', face: '#c49c60', low: '#a27c48', trim: '#64482c' },
  crypt: { build: 'brick', cap: '#8a8ca4', face: '#5b5c78', low: '#464660', trim: '#292a3e' },
  ruin: { build: 'brick', cap: '#a3ae84', face: '#74806a', low: '#5a6656', trim: '#343e34' },
  castle: { build: 'brick', cap: '#c6c0b4', face: '#928a80', low: '#746c66', trim: '#443e40' },
  brown: { build: 'brick', cap: '#c49a76', face: '#94664a', low: '#76503c', trim: '#442c28' },
  palisade: { build: 'timber', cap: '#d2a468', face: '#9a6c3b', low: '#73492a', trim: '#402820' },
};

export const GROUND_COLORS = {
  grass: '#5c8a35', dirt: '#8f6c45', path: '#a58356', water: '#3f86ac', camp: '#9a774c', cave: '#6d6870', crystal: '#5f5284',
  ice: '#a9d2e6', ember: '#4d3d40', moss: '#66744c', crypt: '#565870', sand: '#d3b078', planks: '#8a6040', flagstone: '#928b82',
};
