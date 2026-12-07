// Moonlight Derby — setup: moonlit pitch, clubs, formations, match, tuning.
export const GROUND = { x: 24, y: 76, w: 912, h: 528, net: 20, mouth: 62 };
export const DERBY_LEN = 120;
export const VW = 960;
export const VH = 640;

export const VIOLET = {
  name: 'Moonlight Violet',
  short: 'MOO',
  kit: '#7c4dff',
  dark: '#4527a0',
  trim: '#eafcff',
  dir: 1,
};

export const LIME = {
  name: 'Lime Lightning',
  short: 'LIM',
  kit: '#aeea00',
  dark: '#558b2f',
  trim: '#101828',
  dir: -1,
};

// Five-a-side: keeper, two backs, midfield, striker.
export const ELEVEN = [
  { job: 'GK', fx: 0.04, fy: 0.5, pace: 3.1 },
  { job: 'DF', fx: 0.24, fy: 0.22, pace: 3.4 },
  { job: 'DF', fx: 0.24, fy: 0.78, pace: 3.4 },
  { job: 'MF', fx: 0.5, fy: 0.5, pace: 3.8 },
  { job: 'FW', fx: 0.72, fy: 0.5, pace: 4.0 },
];

// Formation shapes: how far up the pitch each line sits.
export const SHAPES = {
  defensive: { DF: -40, MF: -70, FW: -90 },
  balanced: { DF: 0, MF: 0, FW: 0 },
  attacking: { DF: 50, MF: 80, FW: 110 },
};

export const TUNE = {
  pr: 13,
  br: 9,
  walk: 3.6,
  dash: 5.4,
  drain: 0.55,
  regen: 0.22,
  passSpd: 8.5,
  shotSpd: 11.5,
  drag: 0.988,
  maxSpd: 16,
  trap: 26,
  nick: 20,
  hunt: 260,
  party: 3,
};

export function shotQuery() {
  return new URLSearchParams(location.search).get('shot') || '';
}
