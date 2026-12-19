import { expect, test } from '@playwright/test';
import { LEVELS } from '../src/sim/levels';

test('move the dog, run out of time and retry', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install();
  // Observe the canvas HUD without exposing game state in the app.
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
      this.canvas.dataset.lastText = text;
      original.call(this, text, x, y, maxWidth);
    };
  });
  await page.goto('/');
  const canvas = page.locator('#game');
  await expect(canvas).toHaveAttribute('data-last-text', /sheep 0\/\d+/);
  const level = LEVELS[0]!;
  const startPixel = () => canvas.evaluate((element: HTMLCanvasElement, { x, y }) =>
    Array.from(element.getContext('2d')!.getImageData(x, y, 1, 1).data), level.dogStart);
  const before = await startPixel();
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(300);
  await page.keyboard.up('ArrowRight');
  expect(await startPixel()).not.toEqual(before);

  await page.clock.runFor(level.timeLimit * 1000);
  await expect(canvas).toHaveAttribute('data-last-text', /retry/i);
  await canvas.click();
  await expect(canvas).toHaveAttribute('data-last-text', /sheep 0\/\d+/);
  expect(await startPixel()).toEqual(before);
  expect(errors).toEqual([]);
});
