import * as PIXI from 'pixi.js'
import { Vector2 } from './Vector2'

export class Particle {
  sprite: PIXI.Sprite
  pos: Vector2
  vel: Vector2
  radius: number
  state = 0

  constructor(tex: PIXI.Texture, radius = 10) {
    this.sprite = new PIXI.Sprite(tex)
    this.sprite.anchor.set(0.5)
    this.pos = new Vector2()
    this.vel = new Vector2()
    this.radius = radius
  }

  reset(x: number, y: number, vx = 0, vy = 0) {
    this.pos.set(x, y)
    this.vel.set(vx, vy)
    this.sprite.position.set(x, y)
    this.state = 0
  }

  update(dt: number) {
    this.pos.x += this.vel.x * dt
    this.pos.y += this.vel.y * dt
    this.sprite.position.set(this.pos.x, this.pos.y)
  }
}
