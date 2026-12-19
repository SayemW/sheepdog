export interface Vec { x: number; y: number }
export const len = (v: Vec): number => Math.hypot(v.x, v.y);
export const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
export function clampLen(v: Vec, max: number): Vec {
  const l = len(v);
  return l > max ? { x: (v.x / l) * max, y: (v.y / l) * max } : v;
}
