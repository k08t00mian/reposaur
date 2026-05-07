export class Layout {
  constructor() {
    this.positions = new Map()
    this.dirCenters = new Map()
  }

  place(path) {
    if (this.positions.has(path)) return this.positions.get(path)
    const center = this._center(dir(path))
    const angle = Math.random() * Math.PI * 2
    const r = 1.5 + Math.random() * 3
    const pos = { x: center.x + Math.cos(angle) * r, z: center.z + Math.sin(angle) * r }
    this.positions.set(path, pos)
    return pos
  }

  get(path) { return this.positions.get(path) }

  _center(d) {
    if (this.dirCenters.has(d)) return this.dirCenters.get(d)
    const n = this.dirCenters.size
    const angle = (n * 2.4) + Math.random() * 0.3
    const r = 6 + Math.floor(n / 7) * 9
    const c = { x: Math.cos(angle) * r, z: Math.sin(angle) * r }
    this.dirCenters.set(d, c)
    return c
  }
}

function dir(path) {
  const i = path.lastIndexOf('/')
  return i > 0 ? path.slice(0, i) : '__root__'
}
