import * as PIXI from 'pixi.js'
import { Vector2 } from './Vector2'

export class Laser {
  sprite: PIXI.Sprite
  pos: Vector2
  vel: Vector2
  radius: number
  speed: number
  active: boolean

  constructor(tex: PIXI.Texture) {
    this.sprite = new PIXI.Sprite(tex)
    this.sprite.anchor.set(0.5)
    this.pos = new Vector2()
    this.vel = new Vector2()
    this.radius = 6
    this.speed = 6
    this.active = false
  }

  fire(x: number, y: number, angleRad: number) {
    this.pos.set(x, y)
    this.vel.set(Math.cos(angleRad) * this.speed, Math.sin(angleRad) * this.speed)
    this.sprite.position.set(x, y)
    this.sprite.rotation = angleRad
    this.active = true
    this.sprite.visible = true
  }

  update(dt: number) {
    if (!this.active) return
    this.pos.x += this.vel.x * dt
    this.pos.y += this.vel.y * dt
    this.sprite.position.set(this.pos.x, this.pos.y)
  }

  deactivate() {
    this.active = false
    this.sprite.visible = false
  }

  isOffscreen(w: number, h: number) {
    return this.pos.x < 0 || this.pos.x > w || this.pos.y < 0 || this.pos.y > h
  }
}
