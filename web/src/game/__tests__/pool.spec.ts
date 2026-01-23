import { describe, it, expect } from 'vitest'
import * as PIXI from 'pixi.js'
import { Pool } from '../Pool'

describe('Pool', () => {
  it('gets and releases asteroids', () => {
    const canvas = document.createElement('canvas')
    canvas.width = 16
    canvas.height = 16
    const tex = PIXI.Texture.from(canvas)
    const pool = new Pool(tex, 2)
    const a1 = pool.get()
    const a2 = pool.get()
    expect(a1).toBeDefined()
    expect(a2).toBeDefined()
    pool.release(a1)
    pool.release(a2)
    const a3 = pool.get()
    expect(a3).toBeDefined()
  })
})
