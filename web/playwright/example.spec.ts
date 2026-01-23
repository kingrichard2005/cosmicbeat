import { test, expect } from '@playwright/test'

test('page loads and shooting increases score', async ({ page }) => {
  await page.goto('http://localhost:5173')
  await expect(page).toHaveTitle(/Cosmic Beat/)
  // wait for game to initialize: poll until test hooks are available
  await page.waitForFunction(() => !!(window as any).__TEST_GAME__ && !!(window as any).__TEST_GAME__.getShip)
  // reset game to deterministic state and enable testMode
  await page.evaluate(() => { (window as any).__TEST_GAME__.resetGame(); (window as any).__TEST_GAME__.setTestMode(true) })
  // spawn asteroid directly in front of ship
  const shipPos = await page.evaluate(() => {
    const s = (window as any).__TEST_GAME__.getShip()
    return { x: s.pos.x, y: s.pos.y }
  })
  // asteroid slightly to the right
  await page.evaluate((x, y) => (window as any).__TEST_GAME__.spawnAsteroidAt(x + 80, y, -0.05, 0), shipPos.x, shipPos.y)
  // click towards the asteroid to fire
  await page.mouse.click(shipPos.x + 80, shipPos.y)
  // wait for collision and scoring using helper
  const score = await page.evaluate(() => (window as any).__TEST_GAME__.waitForScore(1, 3000))
  const lives = await page.evaluate(() => (window as any).__TEST_GAME__.getLives())
  // wait for explosion count to increment
  const exploded = await page.evaluate(() => (window as any).__TEST_GAME__.waitForExplodedCount(1, 3000))
  expect(typeof score).toBe('number')
  expect(score).toBeGreaterThanOrEqual(1)
  expect(lives).toBeGreaterThanOrEqual(0)
  expect(exploded).toBeGreaterThanOrEqual(1)
})
