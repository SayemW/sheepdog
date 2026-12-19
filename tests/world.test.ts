import { describe, expect, it } from 'vitest';
import { LEVELS, createWorld, step, bark, setDogTarget, dist } from '../src/sim';

const run = (w: ReturnType<typeof createWorld>, secs: number) => {
  for (let i = 0; i < secs * 60; i++) step(w, 1 / 60);
};

describe('sim', () => {
  it('sheep flee from the dog', () => {
    const w = createWorld(LEVELS[0]!);
    const s = w.sheep[0]!;
    w.dog = { x: s.pos.x - 20, y: s.pos.y };
    w.dogTarget = { ...w.dog };
    const before = dist(s.pos, w.dog);
    run(w, 0.5);
    expect(dist(s.pos, w.dog)).toBeGreaterThan(before);
  });

  it('bark widens the scare radius', () => {
    const mk = (b: boolean) => {
      const w = createWorld(LEVELS[0]!);
      const s = w.sheep[0]!;
      w.dog = { x: s.pos.x - 100, y: s.pos.y };
      w.dogTarget = { ...w.dog };
      if (b) bark(w);
      step(w, 0.1);
      return Math.hypot(s.vel.x, s.vel.y);
    };
    expect(mk(true)).toBeGreaterThan(mk(false));
  });

  it('sheep cannot pass through fences', () => {
    const w = createWorld(LEVELS[0]!);
    const f = w.level.fences[2]!; // pen bottom
    const s = w.sheep[0]!;
    s.pos = { x: f.x + 20, y: f.y + f.h + 8 };
    w.dog = { x: s.pos.x, y: s.pos.y + 20 };
    w.dogTarget = { ...w.dog };
    run(w, 2);
    expect(s.pos.y).toBeGreaterThanOrEqual(f.y + f.h);
  });

  it('wins when all sheep are penned and loses at time limit', () => {
    const w = createWorld(LEVELS[0]!);
    for (const s of w.sheep) s.pos = { x: w.level.pen.x + 25, y: w.level.pen.y + 25 };
    step(w, 1 / 60);
    expect(w.status).toBe('won');
    const l = createWorld(LEVELS[0]!);
    l.time = l.level.timeLimit;
    step(l, 1 / 60);
    expect(l.status).toBe('lost');
  });

  it('dog moves toward target', () => {
    const w = createWorld(LEVELS[0]!);
    setDogTarget(w, { x: 200, y: 160 });
    run(w, 1);
    expect(w.dog.x).toBeGreaterThan(100);
  });
});

describe('events', () => {
  it('queues bark and drains', async () => {
    const { drainEvents } = await import('../src/sim');
    const w = createWorld(LEVELS[0]!);
    bark(w);
    expect(drainEvents(w)).toEqual(['bark']);
    expect(drainEvents(w)).toEqual([]);
  });
  it('emits penned and won', async () => {
    const { drainEvents } = await import('../src/sim');
    const w = createWorld(LEVELS[0]!);
    for (const s of w.sheep) { s.pos = { x: w.level.pen.x + 2, y: w.level.pen.y + 2 }; }
    step(w, 1 / 60);
    const ev = drainEvents(w);
    expect(ev.filter(e => e === 'penned').length).toBe(w.sheep.length);
    expect(ev).toContain('won');
  });
});

describe('edges', () => {
  it('a sheep chased into the top edge is pushed back out, not pinned', () => {
    const w = createWorld(LEVELS[0]!);
    const s = w.sheep[0]!;
    s.pos = { x: 100, y: 6 };
    w.dog = { x: 100, y: 30 };
    w.dogTarget = { ...w.dog };
    w.sheep = [s];
    run(w, 3);
    expect(s.pos.y).toBeGreaterThan(14);
  });
});
