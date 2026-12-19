import { expect, test } from '@playwright/test';

test('move the dog, reach sunset and retry First Field', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install();
  // The HUD is painted on the canvas. Record its text while still rendering it.
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...rest) {
      this.canvas.dataset.lastText = text;
      original.call(this, text, x, y, ...rest);
    };
  });
  await page.goto('/');
  const game = page.locator('#game');
  await expect(game).toHaveAttribute('data-last-text', /First Field.*sheep 0\/6/);

  // Watch the patch of grass around the dog's starting position.
  const startPatch = () => game.evaluate((canvas: HTMLCanvasElement) =>
    Array.from(canvas.getContext('2d')!.getImageData(34, 154, 12, 12).data));
  const initial = await startPatch();
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(300);
  await page.keyboard.up('ArrowRight');
  expect(await startPatch()).not.toEqual(initial);

  await page.clock.runFor(91_000);
  await expect(game).toHaveAttribute('data-last-text', /Sun has set/);
  await game.click();
  await expect(game).toHaveAttribute('data-last-text', /sheep 0\/6.*time (90|89)/);
  expect(await startPatch()).toEqual(initial);
  expect(errors).toEqual([]);
});
