import * as PIXI from 'pixi.js'
import { Particle } from './Particle'
import { Vector2 } from './Vector2'
import { A_RADIUS } from './Constants'

export class Asteroid extends Particle {
  constructor(tex: PIXI.Texture) {
    super(tex, A_RADIUS)
    const s = 1.0
    this.sprite.scale.set(s)
  }

  spawnRandom(width: number, height: number, deterministic = false) {
    if (deterministic) {
      // place at center-top and fall slowly
      const x = width / 2
      const y = 50
      const vx = 0
      const vy = 0.05
      this.reset(x, y, vx, vy)
      return
    }
    const x = Math.random() * width
    const y = Math.random() * height
    const angle = Math.random() * Math.PI * 2
    const speed = 0.05 + Math.random() * 0.2
    this.reset(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed)
  }
}
