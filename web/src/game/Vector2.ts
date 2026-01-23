export class Vector2 {
  x: number
  y: number

  constructor(x = 0, y = 0) {
    this.x = x
    this.y = y
  }

  set(x: number, y: number) {
    this.x = x
    this.y = y
    return this
  }

  copy(v: Vector2) {
    this.x = v.x
    this.y = v.y
    return this
  }

  add(v: Vector2) {
    this.x += v.x
    this.y += v.y
    return this
  }

  sub(v: Vector2) {
    this.x -= v.x
    this.y -= v.y
    return this
  }

  scale(s: number) {
    this.x *= s
    this.y *= s
    return this
  }

  length() {
    return Math.hypot(this.x, this.y)
  }

  normalize() {
    const len = this.length()
    if (len > 0) this.scale(1 / len)
    return this
  }

  distanceTo(v: Vector2) {
    const dx = this.x - v.x
    const dy = this.y - v.y
    return Math.hypot(dx, dy)
  }
}
