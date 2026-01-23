# Cosmic Beat — Web Demo

This folder contains a lightweight Vite + TypeScript scaffold using PixiJS and Howler to run a browser demo of the original Android game logic.

Quick start

```bash
cd web
npm install
npm run dev
```

Open `http://localhost:5173` and the demo will load. The demo is minimal — it preloads background and spaceship assets and starts looped audio. Use pointer/touch to rotate the ship.

Build

```bash
npm run build
npm run preview
```

Tests

Unit tests (Vitest):

```bash
npm run test:unit
```

Playwright smoke tests:

```bash
npm run test:playwright
```

Notes on E2E stability
- The game exposes test helpers on `window.__TEST_GAME__`:
	- `resetGame()` — resets score, lives, and clears entities
	- `spawnAsteroidAt(x,y,vx,vy)` — spawn deterministic asteroids
	- `waitForScore(target, timeout)` — promise that resolves when score reaches target
	- `waitForLives(target, timeout)` — promise that resolves when lives reach (<=) target

	Use these helpers in Playwright tests for deterministic scenarios instead of fixed sleeps.

	- `waitForExplodedCount(target, timeout)` — promise that resolves when the number of explosions reaches target

	Test mode
	- Call `setTestMode(true)` to enable deterministic spawning and simplified velocities for more reliable tests.

Playwright tip
- Instead of `page.waitForTimeout`, wait for the game hooks to be ready:

```ts
await page.waitForFunction(() => !!(window as any).__TEST_GAME__ && !!(window as any).__TEST_GAME__.getShip)
```


Next steps

- Port Java classes to TypeScript modules in `src/game/` and wire them into `Game.update()`.
- Add UI overlays for score and lives.
- Add pooling for lasers/asteroids and port collision logic.
