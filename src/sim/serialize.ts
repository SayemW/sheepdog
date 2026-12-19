import type { Level, Rect } from './types';

/** Compact, URL-safe level encoding for share links (base64url of JSON). */

const b64 = {
  enc: (s: string): string => {
    const bytes = new TextEncoder().encode(s);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  dec: (s: string): string => {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
  },
};

const num = (v: unknown, min: number, max: number): number => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) throw new Error('bad number');
  return v;
};
const rect = (v: unknown, lw: number, lh: number): Rect => {
  const r = v as Rect;
  if (!r || typeof r !== 'object') throw new Error('bad rect');
  const out = { x: num(r.x, 0, lw), y: num(r.y, 0, lh), w: num(r.w, 1, lw), h: num(r.h, 1, lh) };
  if (out.x + out.w > lw || out.y + out.h > lh) throw new Error('rect outside field');
  return out;
};

export function encodeLevel(l: Level): string {
  return b64.enc(JSON.stringify(l));
}

/** Parses and validates untrusted input; throws on anything malformed. */
export function decodeLevel(s: string): Level {
  const o = JSON.parse(b64.dec(s)) as Level;
  const width = num(o.width, 50, 1000), height = num(o.height, 50, 1000);
  if (!Array.isArray(o.fences) || o.fences.length > 200) throw new Error('bad fences');
  if (!Array.isArray(o.sheep) || o.sheep.length < 1 || o.sheep.length > 100) throw new Error('bad sheep');
  return {
    name: typeof o.name === 'string' ? o.name.slice(0, 40) : 'Shared Level',
    width, height,
    dogStart: { x: num(o.dogStart?.x, 0, width), y: num(o.dogStart?.y, 0, height) },
    pen: rect(o.pen, width, height),
    fences: o.fences.map(f => rect(f, width, height)),
    sheep: o.sheep.map(p => ({ x: num(p.x, 0, width), y: num(p.y, 0, height), black: p.black === true })),
    timeLimit: num(o.timeLimit, 5, 3600),
  };
}
