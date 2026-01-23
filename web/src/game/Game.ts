import * as PIXI from 'pixi.js'
import { Howl } from 'howler'
import { Pool } from './Pool'
import { Asteroid } from './Asteroid'
import { SpaceShip } from './SpaceShip'
import { LaserPool } from './LaserPool'
import { Laser } from './Laser'
import { SCORE_STYLE } from './Constants'

export interface GameOptions { width: number; height: number; parent?: string }

export class Game {
  app: PIXI.Application
  bgMusic?: Howl
  pool?: Pool
  asteroids: Asteroid[] = []
  lasers: Laser[] = []
  laserPool?: LaserPool
  ship?: SpaceShip
  score = 0
  lives = 3
  scoreText?: PIXI.Text
  livesText?: PIXI.Text
  explosions: PIXI.AnimatedSprite[] = []
  explodedCount = 0
  testMode = false
  gameOverFlag = false

  constructor(opts: GameOptions) {
    this.app = new PIXI.Application({ width: opts.width, height: opts.height, backgroundColor: 0x000000 })
    if (opts.parent) {
      const el = document.getElementById(opts.parent)
      if (el) el.appendChild(this.app.view)
    } else {
      document.body.appendChild(this.app.view)
    }
  }

  start() {
    this.preload()
  }

  preload() {
    const loader = PIXI.Loader.shared
    loader.add('background', '/assets/background.png')
    loader.add('spaceship', '/assets/spaceship.png')
    loader.add('asteroid', '/assets/asteroid.png')
    loader.add('laser', '/assets/green_laser.png')
    loader.add('explosion', '/assets/explosion.png')
    loader.add('beat', '/assets/beat.ogg')
    loader.load(() => this.create())
  }

  create() {
    const stage = this.app.stage
    const bg = new PIXI.Sprite(PIXI.Loader.shared.resources['background'].texture!)
    bg.width = this.app.screen.width
    bg.height = this.app.screen.height
    stage.addChild(bg)

    // UI
    this.scoreText = new PIXI.Text('Score: 0', SCORE_STYLE)
    this.scoreText.x = 10
    this.scoreText.y = 10
    stage.addChild(this.scoreText)

    this.livesText = new PIXI.Text('Lives: ' + this.lives, SCORE_STYLE)
    this.livesText.x = this.app.screen.width - 120
    this.livesText.y = 10
    stage.addChild(this.livesText)

    // Pool and spawn few asteroids
    const at = PIXI.Loader.shared.resources['asteroid'].texture!
    this.pool = new Pool(at, 8)
    for (let i = 0; i < 5; i++) this.spawnAsteroid()

    // Laser pool
    const ltex = PIXI.Loader.shared.resources['laser'].texture!
    this.laserPool = new LaserPool(ltex, 10)
    // attach laser sprites
    for (let i = 0; i < 10; i++) {
      const l = this.laserPool.get()
      l.deactivate()
      this.lasers.push(l)
      stage.addChild(l.sprite)
      this.laserPool.release(l)
    }

    // Ship
    const stex = PIXI.Loader.shared.resources['spaceship'].texture!
    this.ship = new SpaceShip(stex)
    this.ship.setPosition(this.app.screen.width / 2, this.app.screen.height / 2)
    stage.addChild(this.ship.sprite)

    // input: pointerdown to rotate and fire
    this.app.renderer.plugins.interaction.on('pointerdown', (e: any) => {
      const p = e.data.global
      if (this.ship) {
        this.ship.rotateToPoint(p.x, p.y)
        const l = this.ship.tryFire(this.laserPool!)
        if (l) {
          stage.addChild(l.sprite)
          this.lasers.push(l)
        }
      }
    })

    // start bg music via Howler
    this.bgMusic = new Howl({ src: ['/assets/beat.ogg'], loop: true, volume: 0.5 })
    this.bgMusic.play()

    this.app.ticker.add((delta) => this.update(delta))
  }

  // Test hooks / control API
  spawnAsteroidAt(x: number, y: number, vx = 0.1, vy = 0.1) {
    if (!this.pool) return
    const a = this.pool.get()
    a.reset(x, y, vx, vy)
    this.asteroids.push(a)
    this.app.stage.addChild(a.sprite)
    return a
  }

  resetGame() {
    // remove asteroids
    for (const a of this.asteroids) {
      try { this.app.stage.removeChild(a.sprite) } catch {}
      this.pool?.release(a)
    }
    this.asteroids = []
    // remove lasers
    for (const l of this.lasers) {
      try { this.app.stage.removeChild(l.sprite) } catch {}
      this.laserPool?.release(l)
    }
    this.lasers = []
    // reset score/lives
    this.score = 0
    this.lives = 3
    if (this.scoreText) this.scoreText.text = 'Score: ' + this.score
    if (this.livesText) this.livesText.text = 'Lives: ' + this.lives
  }

  getScore() { return this.score }
  getLives() { return this.lives }
  getShip() { return this.ship }
  waitForScore(target: number, timeoutMs = 5000, intervalMs = 100) {
    return new Promise<number>((resolve, reject) => {
      const start = Date.now()
      const iv = setInterval(() => {
        if (this.score >= target) {
          clearInterval(iv)
          resolve(this.score)
        } else if (Date.now() - start > timeoutMs) {
          clearInterval(iv)
          reject(new Error('timeout waiting for score'))
        }
      }, intervalMs)
    })
  }

  waitForLives(target: number, timeoutMs = 5000, intervalMs = 100) {
    return new Promise<number>((resolve, reject) => {
      const start = Date.now()
      const iv = setInterval(() => {
        if (this.lives <= target) {
          clearInterval(iv)
          resolve(this.lives)
        } else if (Date.now() - start > timeoutMs) {
          clearInterval(iv)
          reject(new Error('timeout waiting for lives'))
        }
      }, intervalMs)
    })
  }

  spawnAsteroid() {
    if (!this.pool) return
    const a = this.pool.get()
    // spawn deterministic when testMode enabled
    a.spawnRandom(this.app.screen.width, this.app.screen.height, this.testMode)
    this.asteroids.push(a)
    this.app.stage.addChild(a.sprite)
  }

  update(delta: number) {
    const dt = delta
    // update asteroids
    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const a = this.asteroids[i]
      a.update(dt)
      // wrap edges
      if (a.pos.x < 0) a.pos.x = this.app.screen.width
      if (a.pos.x > this.app.screen.width) a.pos.x = 0
      if (a.pos.y < 0) a.pos.y = this.app.screen.height
      if (a.pos.y > this.app.screen.height) a.pos.y = 0
    }

    // update lasers
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const l = this.lasers[i]
      if (!l.active) continue
      l.update(dt)
      if (l.isOffscreen(this.app.screen.width, this.app.screen.height)) {
        l.deactivate()
        this.laserPool!.release(l)
        this.lasers.splice(i, 1)
      }
    }

    // collisions: lasers vs asteroids
    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const a = this.asteroids[i]
      for (let j = this.lasers.length - 1; j >= 0; j--) {
        const l = this.lasers[j]
        if (!l.active) continue
        const dist = Math.hypot(a.pos.x - l.pos.x, a.pos.y - l.pos.y)
        if (dist < a.radius + l.radius) {
          // hit
          this.score += 1
          // play explosion animation
          this.playExplosion(a.pos.x, a.pos.y)
          // remove asteroid
          try { this.app.stage.removeChild(a.sprite) } catch {}
          this.pool!.release(a)
          this.asteroids.splice(i, 1)
          // deactivate laser
          l.deactivate()
          this.laserPool!.release(l)
          this.lasers.splice(j, 1)
          // spawn small asteroid pieces (deterministic if testMode)
          const saTex = PIXI.Loader.shared.resources['asteroid'].texture!
          const sa1 = new Asteroid(saTex)
          // spawn small asteroid deterministically when in test mode
          sa1.spawnRandom(this.app.screen.width, this.app.screen.height, this.testMode)
          this.app.stage.addChild(sa1.sprite)
          this.asteroids.push(sa1)
          break
        }
      }
    }

    // collisions: asteroids vs ship
    if (this.ship) {
      for (let i = this.asteroids.length - 1; i >= 0; i--) {
        const a = this.asteroids[i]
        const dist = Math.hypot(a.pos.x - this.ship.pos.x, a.pos.y - this.ship.pos.y)
        if (dist < a.radius + 15) {
          // ship hit
          this.lives -= 1
          if (this.livesText) this.livesText.text = 'Lives: ' + this.lives
          // remove asteroid
          this.pool!.release(a)
          try { this.app.stage.removeChild(a.sprite) } catch {}
          this.asteroids.splice(i, 1)
          if (this.lives <= 0) {
              this.gameOver()
          }
        }
      }
    }

    // TODO: collisions between asteroids and ship -> reduce lives
    // update UI
    if (this.scoreText) this.scoreText.text = 'Score: ' + this.score
    if (this.livesText) this.livesText.text = 'Lives: ' + this.lives
  }

  playExplosion(x: number, y: number) {
    const res = PIXI.Loader.shared.resources['explosion']
    if (!res || !res.texture) return
    const base = res.texture
    const cols = 5
    const rows = 5
    const fw = Math.floor(base.width / cols)
    const fh = Math.floor(base.height / rows)
    const frames: PIXI.Texture[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const rect = new PIXI.Rectangle(c * fw, r * fh, fw, fh)
        frames.push(new PIXI.Texture(base.baseTexture, rect))
      }
    }
    const anim = new PIXI.AnimatedSprite(frames)
    anim.anchor.set(0.5)
    anim.x = x
    anim.y = y
    anim.animationSpeed = 0.5
    anim.loop = false
    anim.onComplete = () => {
      try { this.app.stage.removeChild(anim) } catch {}
      const idx = this.explosions.indexOf(anim)
      if (idx >= 0) this.explosions.splice(idx, 1)
      this.explodedCount += 1
    }
    this.explosions.push(anim)
    this.app.stage.addChild(anim)
    anim.play()
  }

  getExplodedCount() { return this.explodedCount }

  waitForGameOver(timeoutMs = 5000, intervalMs = 100) {
    return new Promise<void>((resolve, reject) => {
      const start = Date.now()
      const iv = setInterval(() => {
        if (this.gameOverFlag) { clearInterval(iv); resolve() }
        else if (Date.now() - start > timeoutMs) { clearInterval(iv); reject(new Error('timeout waiting for game over')) }
      }, intervalMs)
    })
  }

  waitForExplodedCount(target: number, timeoutMs = 5000, intervalMs = 100) {
    return new Promise<number>((resolve, reject) => {
      const start = Date.now()
      const iv = setInterval(() => {
        if (this.explodedCount >= target) {
          clearInterval(iv)
          resolve(this.explodedCount)
        } else if (Date.now() - start > timeoutMs) {
          clearInterval(iv)
          reject(new Error('timeout waiting for exploded count'))
        }
      }, intervalMs)
    })
  }

  gameOver() {
    // stop the ticker
    this.app.ticker.stop()
    this.gameOverFlag = true
    const go = new PIXI.Text('GAME OVER', { fill: 'red', fontSize: 48 })
    go.anchor = new PIXI.TextStyle().align as any
    go.x = this.app.screen.width / 2 - 100
    go.y = this.app.screen.height / 2 - 24
    this.app.stage.addChild(go)
  }

  setTestMode(v: boolean) { this.testMode = v }
}
