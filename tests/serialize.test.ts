import { describe, expect, it } from 'vitest';
import { LEVELS, decodeLevel, encodeLevel } from '../src/sim';

describe('level serialization', () => {
  it('round-trips a level', () => {
    const l = LEVELS[0]!;
    const s = encodeLevel(l);
    expect(s).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeLevel(s)).toEqual({ ...l, sheep: l.sheep.map(p => ({ ...p, black: !!p.black })) });
  });
  it('rejects garbage and out-of-range values', () => {
    expect(() => decodeLevel('!!!')).toThrow();
    const bad = { ...LEVELS[0]!, timeLimit: -1 };
    expect(() => decodeLevel(encodeLevel(bad))).toThrow();
    expect(() => decodeLevel(encodeLevel({ ...LEVELS[0]!, sheep: [] }))).toThrow();
  });
});

describe('rect bounds', () => {
  const base = LEVELS[0]!;
  it('rejects a pen that sticks out of the field', () => {
    const pen = { x: 320, y: 60, w: 50, h: 50 };
    expect(() => decodeLevel(encodeLevel({ ...base, pen }))).toThrow();
    expect(() => decodeLevel(encodeLevel({ ...base, pen: { x: 280, y: 60, w: 41, h: 50 } }))).toThrow();
    expect(() => decodeLevel(encodeLevel({ ...base, pen: { x: 100, y: 160, w: 20, h: 41 } }))).toThrow();
  });
  it('accepts rects that fit exactly, and unicode names', () => {
    const l = { ...base, name: 'Schäfer 🐑', pen: { x: 270, y: 150, w: 50, h: 50 } };
    expect(decodeLevel(encodeLevel(l)).pen).toEqual(l.pen);
    expect(decodeLevel(encodeLevel(l)).name).toBe('Schäfer 🐑');
  });
  it('rejects a fence outside the field', () => {
    expect(() => decodeLevel(encodeLevel({ ...base, fences: [{ x: 310, y: 0, w: 20, h: 5 }] }))).toThrow();
  });
});
