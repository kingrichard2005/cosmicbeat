import { Asteroid } from './Asteroid'
import * as PIXI from 'pixi.js'

export class SmallAsteroid extends Asteroid {
  constructor(tex: PIXI.Texture) {
    super(tex)
    this.radius = 9
    this.sprite.scale.set(0.5)
  }
}
