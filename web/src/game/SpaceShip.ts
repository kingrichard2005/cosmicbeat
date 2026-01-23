import * as PIXI from 'pixi.js'
import { Vector2 } from './Vector2'
import { Laser } from './Laser'

export class SpaceShip {
  sprite: PIXI.Sprite
  pos: Vector2
  angle: number
  fireCooldown = 0

  constructor(tex: PIXI.Texture) {
    this.sprite = new PIXI.Sprite(tex)
    this.sprite.anchor.set(0.5)
    this.pos = new Vector2()
    this.angle = 0
  }

  setPosition(x: number, y: number) {
    this.pos.set(x, y)
    this.sprite.position.set(x, y)
  }

  rotateToPoint(x: number, y: number) {
    const dx = x - this.pos.x
    const dy = y - this.pos.y
    this.angle = Math.atan2(dy, dx)
    this.sprite.rotation = this.angle
  }

  tryFire(pool: { get: () => Laser }) {
    if (this.fireCooldown > 0) return null
    const l = pool.get()
    l.fire(this.pos.x, this.pos.y, this.angle)
    this.fireCooldown = 10 // ticks
    return l
  }

  update(dt: number) {
    if (this.fireCooldown > 0) this.fireCooldown -= dt
  }
}
