// Gobble Dash — shared constants: canvas, palette, tuning and the three stages.
// One job: every number the rest of the game agrees on lives here.
export const CANVAS = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const PLAYER_X = 280;
export const PIXELS_PER_METER = 40;
export const ESCAPE_DISTANCE_M = 1000;
export const MAX_LIVES = 3;
export const GRACE_SECONDS = 1.0;
export const STEP = 1 / 60;

// Coherent autumn palette: orange, brown, cream, brick red.
export const PALETTE = {
  skyTop: '#f7c873',
  skyMid: '#f2a65a',
  skyBottom: '#e07840',
  ground: '#7a4a21',
  groundTop: '#a9713a',
  cream: '#fff3d6',
  brown: '#5b3a1e',
  darkBrown: '#3d2712',
  orange: '#e8722a',
  red: '#c0392b',
  brick: '#a93226',
  leafGreen: '#7d8c3f',
  leafYellow: '#e8b93c',
  leafRed: '#c0392b',
  hay: '#e3b93c',
  metal: '#c8ccd2',
  darkMetal: '#7f8a96',
};

export const STAGES = [
  {
    name: 'Farmyard',
    fromM: 0,
    toM: 300,
    speed: 260,
    spawnGap: [1.15, 1.7],
    sky: ['#f7c873', '#f2a65a', '#e07840'],
    ground: '#7a4a21',
    label: 'STAGE 1 — FARMYARD',
  },
  {
    name: 'Barn',
    fromM: 300,
    toM: 650,
    speed: 330,
    spawnGap: [0.9, 1.4],
    sky: ['#e8a04c', '#d97b2e', '#b4502a'],
    ground: '#6b3f1c',
    label: 'STAGE 2 — BARN',
  },
  {
    name: 'Kitchen',
    fromM: 650,
    toM: 1000,
    speed: 400,
    spawnGap: [0.7, 1.1],
    sky: ['#d98a4a', '#b85c2e', '#8f3a22'],
    ground: '#5e3517',
    label: 'STAGE 3 — KITCHEN',
  },
];

export function stageFor(distanceM) {
  if (distanceM >= STAGES[2].fromM) return STAGES[2];
  if (distanceM >= STAGES[1].fromM) return STAGES[1];
  return STAGES[0];
}

export function stageIndexFor(distanceM) {
  return stageFor(distanceM) === STAGES[2] ? 2 : stageFor(distanceM) === STAGES[1] ? 1 : 0;
}
