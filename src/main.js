import * as THREE from 'three'
import { createScene } from './scene.js'
import { UI } from './ui.js'
import { fetchCommits, parseRepoUrl, setToken } from './github.js'
import { buildSnapshots } from './git-parser.js'
import { Layout } from './layout.js'
import { Organism } from './organism.js'
import { Timeline } from './timeline.js'
import { Exporter } from './exporter.js'

const { renderer, scene, camera, controls, composer } = createScene(document.getElementById('canvas'))

const layout = new Layout()
const organisms = new Map()
let timeline = null
const exporter = new Exporter(renderer)

const ui = new UI({
  onLoad: load,
  onPlay:       () => timeline?.play(),
  onPause:      () => timeline?.pause(),
  onSpeed:      s  => timeline?.setSpeed(s),
  onSeek:       i  => timeline?.seekTo(i),
  onRecord:     () => exporter.start(),
  onStopRecord: () => exporter.stop(),
})

async function load(url, token) {
  try {
    const { owner, repo } = parseRepoUrl(url)
    if (token) setToken(token)

    ui.showOverlay(`Fetching commits for ${owner}/${repo}…`)
    const commits = await fetchCommits(owner, repo, 150)

    ui.showOverlay(`Building timeline — ${commits.length} commits…`)
    const snapshots = await buildSnapshots(owner, repo, commits,
      (i, n) => ui.showOverlay(`Processing commit ${i + 1} / ${n}…`)
    )

    ui.hideOverlay()
    ui.showHUD(snapshots.length)

    timeline = new Timeline(snapshots, applySnapshot)
    timeline.play()
    ui.setPlaying(true)
  } catch (err) {
    ui.hideOverlay()
    ui.showError(err.message)
  }
}

function applySnapshot(snap, i, total) {
  ui.updateCommit(snap, i, total)

  for (const file of snap.files) {
    if (file.status === 'deleted') {
      organisms.get(file.path)?.update(0, 'deleted')
      continue
    }
    if (!organisms.has(file.path)) {
      const pos = layout.place(file.path)
      const org = new Organism(file.path, scene)
      org.setPosition(pos.x, pos.z)
      organisms.set(file.path, org)
    }
    organisms.get(file.path).update(file.size, file.status)
  }
}

const clock = new THREE.Clock()
const autoOrbitAxis = new THREE.Vector3(0, 1, 0)

function animate() {
  requestAnimationFrame(animate)
  const dt = clock.getDelta()

  timeline?.tick(dt)
  controls.update()

  camera.position.applyAxisAngle(autoOrbitAxis, dt * 0.04)
  camera.lookAt(0, 2, 0)

  for (const [path, org] of organisms) {
    if (!org.tick(dt)) organisms.delete(path)
  }

  composer.render()
}

animate()
