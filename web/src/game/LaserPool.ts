import { Laser } from './Laser'
import * as PIXI from 'pixi.js'

export class LaserPool {
  private items: Laser[] = []
  private tex: PIXI.Texture

  constructor(tex: PIXI.Texture, initial = 10) {
    this.tex = tex
    for (let i = 0; i < initial; i++) this.items.push(new Laser(tex))
  }

  get(): Laser {
    return this.items.length ? this.items.pop()! : new Laser(this.tex)
  }

  release(l: Laser) {
    l.deactivate()
    this.items.push(l)
  }
}
