import { Game } from './game/Game'

const app = new Game({
  width: 480,
  height: 800,
  parent: 'game'
})

// expose for tests
(window as any).__TEST_GAME__ = app

app.start()
