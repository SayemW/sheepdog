import type { Level } from './types';

export const LEVELS: Level[] = [
  {
    name: 'First Field',
    width: 320,
    height: 200,
    dogStart: { x: 40, y: 160 },
    // pen is an open-topped box: fences on left, right and bottom
    pen: { x: 250, y: 60, w: 50, h: 50 },
    fences: [
      { x: 246, y: 56, w: 4, h: 58 },
      { x: 300, y: 56, w: 4, h: 58 },
      { x: 246, y: 110, w: 58, h: 4 },
    ],
    sheep: [
      { x: 120, y: 90 }, { x: 135, y: 100 }, { x: 110, y: 110 },
      { x: 140, y: 80 }, { x: 125, y: 125 }, { x: 150, y: 110, black: true },
    ],
    timeLimit: 90,
  },
];
