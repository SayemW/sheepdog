import type { World } from './types';
import { clampLen, dist, type Vec } from './vec';

/** One visit in the final quarter. A nearby bark clears the field for the night. */
export function stepWolf(w: World, dt: number, barkRadius: number): void {
  if (w.time < w.level.timeLimit * 0.75 || w.wolf === null) return;
  if (!w.wolf) {
    w.wolf = { x: 8, y: w.level.height / 2 };
    w.events.push('wolf');
  }
  const wolf = w.wolf;
  if (w.barkTimer > 0 && dist(wolf, w.dog) <= barkRadius) {
    w.wolf = null;
    return;
  }

  let target: Vec | undefined;
  for (const s of w.sheep) {
    if (!s.penned && (!target || dist(wolf, s.pos) < dist(wolf, target))) target = s.pos;
  }
  if (!target) return;
  const move = clampLen({ x: target.x - wolf.x, y: target.y - wolf.y }, 30 * dt);
  wolf.x += move.x;
  wolf.y += move.y;
}

export function wolfFear(pos: Vec, wolf: Vec): Vec {
  const d = dist(pos, wolf);
  const strength = 400 * Math.max(0, 1 - d / 55);
  if (!d) return { x: strength, y: 0 };
  return { x: (pos.x - wolf.x) / d * strength, y: (pos.y - wolf.y) / d * strength };
}
