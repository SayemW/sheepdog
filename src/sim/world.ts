import { stepWolf, wolfFear } from './wolf';
import type { GameEvent, Level, Rect, World } from './types';
import { clampLen, dist, len, type Vec } from './vec';

export const DOG_SPEED = 140;
export const SHEEP_SPEED = 45;
export const FLEE_SPEED = 110;
export const DOG_FEAR_RADIUS = 70;
export const BARK_RADIUS = 130;
export const BARK_DURATION = 0.4;
export const SHEEP_RADIUS = 5;
export const EDGE_MARGIN = 25;
export const EDGE_PUSH = 300;

export function createWorld(level: Level, seed = 1): World {
  void seed;
  return {
    level,
    dog: { ...level.dogStart },
    dogTarget: { ...level.dogStart },
    sheep: level.sheep.map(s => ({
      pos: { x: s.x, y: s.y }, vel: { x: 0, y: 0 }, black: !!s.black, penned: false,
    })),
    time: 0,
    barkTimer: 0,
    status: 'playing',
    events: [],
  };
}

export const inRect = (p: Vec, r: Rect, pad = 0): boolean =>
  p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;

export function bark(w: World): void {
  if (w.status === 'playing') { w.barkTimer = BARK_DURATION; w.events.push('bark'); }
}

/** Returns and clears the queued events. */
export function drainEvents(w: World): GameEvent[] {
  return w.events.splice(0);
}

export function setDogTarget(w: World, p: Vec): void {
  w.dogTarget = { x: p.x, y: p.y };
}

function pushOutOfFences(p: Vec, fences: Rect[]): void {
  for (const f of fences) {
    if (!inRect(p, f, SHEEP_RADIUS)) continue;
    const l = p.x - (f.x - SHEEP_RADIUS), r = f.x + f.w + SHEEP_RADIUS - p.x;
    const t = p.y - (f.y - SHEEP_RADIUS), b = f.y + f.h + SHEEP_RADIUS - p.y;
    const m = Math.min(l, r, t, b);
    if (m === l) p.x = f.x - SHEEP_RADIUS;
    else if (m === r) p.x = f.x + f.w + SHEEP_RADIUS;
    else if (m === t) p.y = f.y - SHEEP_RADIUS;
    else p.y = f.y + f.h + SHEEP_RADIUS;
  }
}

/** Advance the simulation by dt seconds. Deterministic: no randomness. */
export function step(w: World, dt: number): void {
  if (w.status !== 'playing') return;
  const { level } = w;
  w.time += dt;
  w.barkTimer = Math.max(0, w.barkTimer - dt);

  // dog moves toward target
  const dx = w.dogTarget.x - w.dog.x, dy = w.dogTarget.y - w.dog.y;
  const dl = Math.hypot(dx, dy);
  if (dl > 1) {
    const move = Math.min(dl, DOG_SPEED * dt);
    w.dog.x += (dx / dl) * move;
    w.dog.y += (dy / dl) * move;
  }
  w.dog.x = Math.min(Math.max(w.dog.x, 0), level.width);
  w.dog.y = Math.min(Math.max(w.dog.y, 0), level.height);

  stepWolf(w, dt, BARK_RADIUS);
  if (w.wolf) pushOutOfFences(w.wolf, level.fences);
  const free = w.sheep.filter(s => !s.penned);
  for (const s of w.sheep) {
    if (s.penned) continue;
    let ax = 0, ay = 0;

    // flee from dog (stubborn black sheep reacts less)
    const dd = dist(s.pos, w.dog);
    const fear = (s.black ? 0.6 : 1) * DOG_FEAR_RADIUS + (w.barkTimer > 0 ? BARK_RADIUS - DOG_FEAR_RADIUS : 0);
    let panic = 0;
    if (dd < fear && dd > 0.001) {
      panic = 1 - dd / fear;
      let fx = ((s.pos.x - w.dog.x) / dd) * panic * FLEE_SPEED * 4;
      let fy = ((s.pos.y - w.dog.y) / dd) * panic * FLEE_SPEED * 4;
      // fleeing into a wall: slide along it instead of getting pinned
      const m = EDGE_MARGIN;
      if ((fy < 0 && s.pos.y < m) || (fy > 0 && s.pos.y > level.height - m)) {
        fx += (fx >= 0 ? 1 : -1) * Math.abs(fy); fy = 0;
      }
      if ((fx < 0 && s.pos.x < m) || (fx > 0 && s.pos.x > level.width - m)) {
        fy += (fy >= 0 ? 1 : -1) * Math.abs(fx); fx = 0;
      }
      ax += fx; ay += fy;
    }

    if (w.wolf) {
      const flee = wolfFear(s.pos, w.wolf);
      ax += flee.x;
      ay += flee.y;
    }

    // flocking: cohesion toward neighbours, separation from close ones
    let cx = 0, cy = 0, n = 0;
    for (const o of free) {
      if (o === s) continue;
      const d = dist(s.pos, o.pos);
      if (d < 60) { cx += o.pos.x; cy += o.pos.y; n++; }
      if (d < 12 && d > 0.001) {
        ax += ((s.pos.x - o.pos.x) / d) * 40;
        ay += ((s.pos.y - o.pos.y) / d) * 40;
      }
    }
    if (n > 0) {
      ax += (cx / n - s.pos.x) * 0.4;
      ay += (cy / n - s.pos.y) * 0.4;
    }

    // keep away from the field edges so the flock doesn't get pinned there
    const m = EDGE_MARGIN, lw = level.width, lh = level.height;
    if (s.pos.x < m) ax += (1 - s.pos.x / m) * EDGE_PUSH;
    if (s.pos.x > lw - m) ax -= (1 - (lw - s.pos.x) / m) * EDGE_PUSH;
    if (s.pos.y < m) ay += (1 - s.pos.y / m) * EDGE_PUSH;
    if (s.pos.y > lh - m) ay -= (1 - (lh - s.pos.y) / m) * EDGE_PUSH;

    // damping, then limit speed
    s.vel.x = (s.vel.x + ax * dt) * 0.92;
    s.vel.y = (s.vel.y + ay * dt) * 0.92;
    const maxV = panic > 0 ? FLEE_SPEED : SHEEP_SPEED;
    s.vel = clampLen(s.vel, maxV);
    s.pos.x += s.vel.x * dt;
    s.pos.y += s.vel.y * dt;

    s.pos.x = Math.min(Math.max(s.pos.x, SHEEP_RADIUS), level.width - SHEEP_RADIUS);
    s.pos.y = Math.min(Math.max(s.pos.y, SHEEP_RADIUS), level.height - SHEEP_RADIUS);
    pushOutOfFences(s.pos, level.fences);

    if (inRect(s.pos, level.pen)) { s.penned = true; w.events.push('penned'); }
  }

  if (w.sheep.every(s => s.penned)) { w.status = 'won'; w.events.push('won'); }
  else if (w.time >= level.timeLimit) { w.status = 'lost'; w.events.push('lost'); }
}

export const speed = (v: Vec): number => len(v);
