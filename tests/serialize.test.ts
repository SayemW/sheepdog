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
