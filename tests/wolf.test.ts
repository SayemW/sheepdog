import { expect, test } from 'vitest';
import { bark, createWorld, LEVELS, step } from '../src/sim';

test('wolf arrives once at dusk, scatters sheep and leaves after a nearby bark', () => {
  const w = createWorld({ ...LEVELS[0]!, dogStart: { x: 300, y: 180 },
    sheep: [{ x: 40, y: 100 }], timeLimit: 40 });
  w.time = 29.96;
  step(w, 0.02);
  expect(w.wolf).toBeUndefined();
  bark(w);
  step(w, 0.03);
  expect(w.wolf?.x).toBeGreaterThan(8);
  expect(w.sheep[0]!.vel.x).toBeGreaterThan(0);
  w.dog = w.dogTarget = { x: 10, y: 140 };
  bark(w);
  step(w, 0.02);
  expect(w.wolf).toBeNull();
  for (let i = 0; i < 30; i++) step(w, 0.02);
  expect(w.wolf).toBeNull();
  expect(w.events.filter(e => e === 'wolf')).toHaveLength(1);
});
