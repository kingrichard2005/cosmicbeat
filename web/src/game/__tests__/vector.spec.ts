import { describe, it, expect } from 'vitest'
import { Vector2 } from '../Vector2'

describe('Vector2', () => {
  it('adds and scales properly', () => {
    const a = new Vector2(2, 3)
    const b = new Vector2(1, -1)
    a.add(b)
    expect(a.x).toBe(3)
    expect(a.y).toBe(2)
    a.scale(2)
    expect(a.x).toBe(6)
    expect(a.y).toBe(4)
  })
})
