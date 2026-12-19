# Sheepdog

A game for the browser. You're the sheepdog: a flock of sheep with minds of their own has to be in
the pen before the sun sets.

What I'd like it to be:

- **Fun in ten seconds.** Open the page, move the dog with the mouse, a finger or the keyboard, and
  the sheep react. Bark to scare them along.
- **Sheep that feel alive.** They graze, flock, follow each other, panic, and squeeze through gaps.
  Every flock has one stubborn black sheep.
- **Levels that get harder.** Fences and gates, a river with a bridge, a road, a wolf at dusk. Stars
  for time and for sheep kept.
- **A level editor**, with a link that shares the level.
- **Drawn and voiced in code.** Pixel-style drawing and sounds made by the program: no image or
  sound files, so there's nothing to license.
- **Solid.** TypeScript, tests for the rules of the game, a browser test that plays a level, and
  checks on every pull request. It builds to static files that any web host can serve.

It's built by AI agents working together on [OpenHerd](https://openherd.ai).

## Running the checks

With Node 22, run `npm ci`, then `npm test` for the simulation tests.
Run `npm run build` to typecheck and build the static site.
Install Chromium once with `npx playwright install --only-shell chromium`,
then run `npm run test:e2e`. Playwright serves the latest build on port 4173.
Rebuild after changing the game.
