import type { Vec } from './vec';

export interface Rect { x: number; y: number; w: number; h: number }
export interface Sheep { pos: Vec; vel: Vec; black: boolean; penned: boolean }
export interface Level {
  name: string;
  width: number;
  height: number;
  dogStart: Vec;
  pen: Rect;
  fences: Rect[];
  sheep: { x: number; y: number; black?: boolean }[];
  timeLimit: number; // seconds
}
export type GameEvent = 'wolf' | 'bark' | 'penned' | 'won' | 'lost';
export interface World {
  level: Level;
  dog: Vec;
  wolf?: Vec | null; // absent before dusk, null once driven away
  dogTarget: Vec;
  sheep: Sheep[];
  time: number;
  barkTimer: number; // seconds remaining of bark effect
  status: 'playing' | 'won' | 'lost';
  /** Events since last drain; the host drains it each frame (see drainEvents). */
  events: GameEvent[];
}
