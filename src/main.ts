import { LEVELS, bark, createWorld, setDogTarget, step, type World } from './sim';
import { draw } from './render/draw';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
let world: World = createWorld(LEVELS[0]!);
canvas.width = world.level.width;
canvas.height = world.level.height;

function toLevel(e: { clientX: number; clientY: number }) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * world.level.width,
    y: ((e.clientY - r.top) / r.height) * world.level.height,
  };
}
canvas.addEventListener('pointermove', e => setDogTarget(world, toLevel(e)));
canvas.addEventListener('pointerdown', e => {
  if (world.status !== 'playing') { world = createWorld(LEVELS[0]!); return; }
  setDogTarget(world, toLevel(e));
  bark(world);
});
const keys = new Set<string>();
addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); bark(world); }
  keys.add(e.code);
});
addEventListener('keyup', e => keys.delete(e.code));

function keyboardTarget(): void {
  const dx = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
  const dy = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0);
  if (dx || dy) setDogTarget(world, { x: world.dog.x + dx * 40, y: world.dog.y + dy * 40 });
}

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  keyboardTarget();
  step(world, dt);
  draw(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
