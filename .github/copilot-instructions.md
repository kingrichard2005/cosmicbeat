# Cosmic Beat — AI Coding Instructions

## Project Overview
Dual-structure codebase: archived Android game (`trunk/`) and active TypeScript browser port (`web/`). The web version is the **primary development target**—a PixiJS + Howler + Vite game that ports original Java game logic to modern browser APIs. Android code exists for archival reference only.

## Architecture & Data Flow

### Core Game Loop Pattern
[Game.ts](../web/src/game/Game.ts) drives all entity updates via `update(delta)` tick handler:
1. Update all asteroids/lasers positions using delta time
2. Apply edge-wrapping for asteroids (toroidal space)
3. Check laser-asteroid and asteroid-ship collisions using radius-based detection
4. Manage object pooling via [Pool.ts](../web/src/game/Pool.ts) and [LaserPool.ts](../web/src/game/LaserPool.ts)
5. Trigger explosion animations via sprite sheets when entities collide
6. Update UI text overlays (score/lives) every frame

### Object Pooling Strategy
**Critical pattern:** Pre-allocate entities to avoid runtime instantiation overhead. Both Java and TypeScript versions use pools:
- Asteroids: [Pool.ts](../web/src/game/Pool.ts) pre-creates N asteroids, `get()` returns inactive, `release()` returns to pool
- Lasers: [LaserPool.ts](../web/src/game/LaserPool.ts) manages laser instances similarly
- Java reference: [Pool.java](../trunk/src/edu/csuci/collisiontest/Pool.java) shows original static pool pattern

When adding new entity types, follow the pool pattern—never `new Sprite()` in game loop.

### Collision Detection
Simple circle-circle using `Math.hypot(dx, dy) < r1 + r2`. Radii defined in [Constants.ts](../web/src/game/Constants.ts). No quad-tree or spatial partitioning—entity counts stay small enough for O(n²) checks.

## Development Workflows

### Running the Game Locally
```bash
cd web
npm install
npm run dev  # opens localhost:5173
```

### Testing Commands
**Unit tests (Vitest):** Fast, isolated logic tests for pools/vectors
```bash
cd web
npm run test:unit  # runs src/game/__tests__/*.spec.ts
```

**E2E tests (Playwright):** Full browser automation with deterministic spawning
```bash
cd web
npm run test:playwright  # runs playwright/*.spec.ts
```

### E2E Test Pattern (Critical for Reliability)
**Never use `page.waitForTimeout()` in Playwright tests.** Instead, use game test hooks exposed on `window.__TEST_GAME__`:
- `resetGame()` — clears entities, resets score/lives
- `setTestMode(true)` — enables deterministic spawning/velocities
- `spawnAsteroidAt(x, y, vx, vy)` — spawn at exact coordinates
- `waitForScore(target, timeout)` — promise-based polling
- `waitForExplodedCount(target, timeout)` — wait for N explosions

Example from [example.spec.ts](../web/playwright/example.spec.ts#L6-L11):
```typescript
await page.waitForFunction(() => !!(window as any).__TEST_GAME__?.getShip)
await page.evaluate(() => {
  (window as any).__TEST_GAME__.resetGame()
  (window as any).__TEST_GAME__.setTestMode(true)
})
```

### Build & Preview
```bash
cd web
npm run build   # outputs to web/dist/
npm run preview # serves production build locally
```

## Project-Specific Conventions

### Vector2 vs Vector2D
TypeScript port uses [Vector2.ts](../web/src/game/Vector2.ts), Java original uses `Vector2D.java`. Both are simple `{x, y}` + magnitude/normalize helpers. When porting Java code, translate `Vector2D` → `Vector2` and adapt method calls (e.g., Java's `getMagnitude()` → TS's `length()` property).

### Asset Loading Pattern
PixiJS Loader in [Game.ts](../web/src/game/Game.ts#L42-L49) preloads all textures/audio before `create()` runs. Assets live in `web/public/assets/`. When adding new sprites:
1. Add file to `web/public/assets/`
2. Register in `preload()`: `loader.add('key', '/assets/filename.png')`
3. Access via `PIXI.Loader.shared.resources['key'].texture`

### Entity Lifecycle States
[Constants.ts](../web/src/game/Constants.ts) defines `ALIVE`, `EXPLODE`, `DEAD` states. Not consistently used yet—prefer `active` boolean flag pattern (see [Laser.ts](../web/src/game/Laser.ts)).

### Test Mode Determinism
`testMode` flag in [Game.ts](../web/src/game/Game.ts#L26) triggers:
- Fixed spawn positions instead of random
- Simplified velocities for predictable trajectories
- Enables reproducible E2E test scenarios

Always enable via `setTestMode(true)` in Playwright tests before spawning entities.

## Android Archive Notes
- `trunk/` preserved read-only—original CSUCI student project
- Targets ancient Android APIs (API level ~8-10)
- Java → TypeScript mappings already done for core classes
- Use as **reference only** when porting missing features (e.g., `BlackHole.java` not yet ported)

## Key Files Reference
- [web/src/game/Game.ts](../web/src/game/Game.ts) — main game loop, collision logic, test hooks
- [web/src/game/Pool.ts](../web/src/game/Pool.ts) — generic entity pooling
- [web/playwright/example.spec.ts](../web/playwright/example.spec.ts) — deterministic E2E test pattern
- [trunk/src/edu/csuci/collisiontest/](../trunk/src/edu/csuci/collisiontest/) — original Java reference
