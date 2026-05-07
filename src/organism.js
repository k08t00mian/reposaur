import * as THREE from 'three'

const EXT_COLOR = {
  js: 0xf7df1e, ts: 0x3178c6, jsx: 0x61dafb, tsx: 0x61dafb,
  py: 0x3572a5, rb: 0xcc342d, go: 0x00add8, rs: 0xdea584,
  java: 0xb07219, c: 0x555555, cpp: 0xf34b7d, cs: 0x178600,
  php: 0x4f5d95, html: 0xe34c26, css: 0x563d7c, scss: 0xc6538c,
  md: 0x4caf50, json: 0xf5a623, yaml: 0xcb171e, yml: 0xcb171e,
  sh: 0x89e051, swift: 0xf05138, kt: 0xa97bff, dart: 0x00b4ab,
}

function colorFor(path) {
  const i = path.lastIndexOf('.')
  const ext = i > 0 ? path.slice(i + 1).toLowerCase() : ''
  return EXT_COLOR[ext] ?? 0x778899
}

export class Organism {
  constructor(path, scene) {
    this.path = path
    this.scene = scene
    this.targetScale = 0
    this.currentScale = 0
    this.alive = true
    this.age = 0

    const color = colorFor(path)

    this.trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.13, 1, 6),
      new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.15 })
    )
    this.trunk.castShadow = true

    this.canopy = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.48, 1),
      new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.3, transparent: true, opacity: 0.88 })
    )
    this.canopy.position.y = 0.7

    this.group = new THREE.Group()
    this.group.add(this.trunk, this.canopy)
    this.group.scale.setScalar(0.001)
    scene.add(this.group)

    this.particles = null
  }

  setPosition(x, z) { this.group.position.set(x, 0, z) }

  update(size, status) {
    this.alive = status !== 'deleted'
    this.targetScale = this.alive ? Math.max(0.3, Math.min(3.2, Math.sqrt(size / 400))) : 0
    if (status === 'added' || status === 'modified') this._burst()
  }

  _burst() {
    if (this.particles) { this.scene.remove(this.particles); this.particles.geometry.dispose() }
    const n = 24
    const pos = new Float32Array(n * 3)
    const vel = []
    const { x, z } = this.group.position
    for (let i = 0; i < n; i++) {
      pos[i * 3] = x; pos[i * 3 + 1] = this.currentScale * 0.6; pos[i * 3 + 2] = z
      vel.push((Math.random() - 0.5) * 0.12, Math.random() * 0.12, (Math.random() - 0.5) * 0.12)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.particles = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.14, transparent: true }))
    this.particles._vel = vel
    this.particles._life = 1
    this.scene.add(this.particles)
  }

  tick(dt) {
    this.currentScale += (this.targetScale - this.currentScale) * Math.min(1, dt * 3.5)
    this.group.scale.setScalar(Math.max(0.001, this.currentScale))
    this.age += dt
    this.canopy.position.y = 0.7 + Math.sin(this.age * 1.4) * 0.045
    this.group.rotation.y += dt * 0.18

    if (!this.alive && this.currentScale < 0.01) { this.dispose(); return false }

    if (this.particles) {
      const p = this.particles.geometry.attributes.position.array
      const v = this.particles._vel
      this.particles._life -= dt * 0.9
      this.particles.material.opacity = Math.max(0, this.particles._life)
      for (let i = 0; i < p.length / 3; i++) {
        p[i*3] += v[i*3]; p[i*3+1] += v[i*3+1]; p[i*3+2] += v[i*3+2]
        v[i*3+1] -= 0.003
      }
      this.particles.geometry.attributes.position.needsUpdate = true
      if (this.particles._life <= 0) { this.scene.remove(this.particles); this.particles.geometry.dispose(); this.particles = null }
    }
    return true
  }

  dispose() {
    this.scene.remove(this.group)
    ;[this.trunk, this.canopy].forEach(m => { m.geometry.dispose(); m.material.dispose() })
    if (this.particles) { this.scene.remove(this.particles); this.particles.geometry.dispose() }
  }
}
