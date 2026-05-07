export class Timeline {
  constructor(snapshots, onStep) {
    this.snapshots = snapshots
    this.onStep = onStep
    this.index = 0
    this.playing = false
    this.speed = 1
    this._msPerCommit = 700
    this._elapsed = 0
  }

  play()  { this.playing = true }
  pause() { this.playing = false }
  toggle() { this.playing ? this.pause() : this.play() }
  setSpeed(s) { this.speed = s }

  seekTo(i) {
    this.index = Math.max(0, Math.min(this.snapshots.length - 1, i))
    this.onStep(this.snapshots[this.index], this.index, this.snapshots.length)
  }

  tick(dt) {
    if (!this.playing || !this.snapshots.length) return
    if (this.index >= this.snapshots.length) { this.playing = false; return }
    this._elapsed += dt * 1000 * this.speed
    if (this._elapsed >= this._msPerCommit) {
      this._elapsed = 0
      this.onStep(this.snapshots[this.index], this.index, this.snapshots.length)
      this.index++
    }
  }
}
