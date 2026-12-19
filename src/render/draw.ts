import type { World } from '../sim';

/** Pixel-style drawing, all in code. The canvas is the level size; CSS scales it up. */
export function draw(ctx: CanvasRenderingContext2D, w: World): void {
  const { level } = w;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#4f8a3a';
  ctx.fillRect(0, 0, level.width, level.height);
  // grass speckle (deterministic)
  ctx.fillStyle = '#5a9a44';
  for (let i = 0; i < 160; i++) ctx.fillRect((i * 53) % level.width, (i * 97) % level.height, 2, 1);

  const p = level.pen;
  ctx.fillStyle = '#6f5a35';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = '#8b5e2b';
  for (const f of level.fences) ctx.fillRect(Math.round(f.x), Math.round(f.y), f.w, f.h);

  for (const s of w.sheep) {
    const x = Math.round(s.pos.x), y = Math.round(s.pos.y);
    ctx.fillStyle = s.black ? '#222' : '#f4f4f0';
    ctx.fillRect(x - 4, y - 3, 8, 6);
    ctx.fillStyle = s.black ? '#000' : '#333';
    ctx.fillRect(x + (s.vel.x < 0 ? -5 : 3), y - 2, 2, 3);
  }

  if (w.wolf) {
    const x = Math.round(w.wolf.x), y = Math.round(w.wolf.y);
    ctx.fillStyle = "#262335";
    ctx.fillRect(x - 6, y - 4, 12, 9);
    ctx.fillRect(x - 6, y - 7, 3, 3);
    ctx.fillRect(x + 3, y - 7, 3, 3);
    ctx.fillStyle = "#ffb436";
    ctx.fillRect(x - 4, y - 2, 2, 2);
    ctx.fillRect(x + 2, y - 2, 2, 2);
    ctx.font = "10px monospace";
    ctx.fillText("Wolf! Bark nearby (Space or tap)", 4, 23);
  }

  const dx = Math.round(w.dog.x), dy = Math.round(w.dog.y);
  if (w.barkTimer > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.strokeRect(dx - 20, dy - 20, 40, 40);
  }
  ctx.fillStyle = '#b5651d';
  ctx.fillRect(dx - 4, dy - 3, 8, 6);
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(dx + 2, dy - 4, 3, 3);

  ctx.fillStyle = '#fff';
  ctx.font = '10px monospace';
  const left = Math.max(0, Math.ceil(level.timeLimit - w.time));
  const penned = w.sheep.filter(s => s.penned).length;
  ctx.fillText(`${level.name}  sheep ${penned}/${w.sheep.length}  time ${left}`, 4, 11);
  if (w.status !== 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, level.height / 2 - 24, level.width, 48);
    ctx.fillStyle = '#fff';
    ctx.fillText(w.status === 'won' ? 'All penned! Click to replay' : 'Sun has set! Click to retry',
      level.width / 2 - 85, level.height / 2 + 3);
  }
}
