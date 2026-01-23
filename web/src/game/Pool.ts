import { Asteroid } from './Asteroid'
import * as PIXI from 'pixi.js'

export class Pool {
  private items: Asteroid[] = []
  private tex: PIXI.Texture

  constructor(tex: PIXI.Texture, initial = 10) {
    this.tex = tex
    for (let i = 0; i < initial; i++) this.items.push(new Asteroid(tex))
  }

  get(): Asteroid {
    return this.items.length ? this.items.pop()! : new Asteroid(this.tex)
  }

  release(a: Asteroid) {
    this.items.push(a)
  }
}
