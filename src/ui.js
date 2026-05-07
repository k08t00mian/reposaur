export class UI {
  constructor(cbs) {
    this.cbs = cbs
    this._rec = false
    this._bind()
  }

  _q(id) { return document.getElementById(id) }

  _bind() {
    this.landing   = this._q('landing')
    this.hud       = this._q('hud')
    this.overlay   = this._q('overlay')
    this.overlayMsg = this._q('overlay-msg')
    this.errorMsg  = this._q('error-msg')
    this.playBtn   = this._q('play-btn')
    this.scrubber  = this._q('scrubber')
    this.progressBar = this._q('progress-bar')
    this.commitMsg = this._q('commit-msg')
    this.commitDate = this._q('commit-date')
    this.commitAuthor = this._q('commit-author')
    this.recordBtn = this._q('record-btn')

    this._q('repo-form').addEventListener('submit', e => {
      e.preventDefault()
      this.cbs.onLoad(this._q('repo-url').value.trim(), this._q('gh-token').value.trim())
    })

    this.playBtn.addEventListener('click', () => {
      const playing = this.playBtn.dataset.playing === 'true'
      playing ? this.cbs.onPause() : this.cbs.onPlay()
      this.setPlaying(!playing)
    })

    this._q('speed-select').addEventListener('change', e => this.cbs.onSpeed(parseFloat(e.target.value)))
    this.scrubber.addEventListener('input', e => this.cbs.onSeek(parseInt(e.target.value)))

    this.recordBtn.addEventListener('click', () => {
      this._rec = !this._rec
      this._rec ? this.cbs.onRecord() : this.cbs.onStopRecord()
      this.recordBtn.textContent = this._rec ? '⏹ Stop' : '⏺ Record'
      this.recordBtn.classList.toggle('recording', this._rec)
    })
  }

  showOverlay(msg) { this.overlayMsg.textContent = msg; this.overlay.style.display = 'flex' }
  hideOverlay()    { this.overlay.style.display = 'none' }

  showError(msg) {
    this.errorMsg.textContent = msg
    this.errorMsg.style.display = 'block'
    setTimeout(() => { this.errorMsg.style.display = 'none' }, 5000)
  }

  showHUD(total) {
    this.landing.style.display = 'none'
    this.hud.style.display = 'flex'
    this.scrubber.max = total - 1
    this.scrubber.value = 0
  }

  setPlaying(v) {
    this.playBtn.dataset.playing = v
    this.playBtn.textContent = v ? '⏸' : '▶'
  }

  updateCommit(snap, i, total) {
    this.commitDate.textContent = snap.date.toLocaleDateString()
    this.commitAuthor.textContent = snap.author
    this.commitMsg.textContent = snap.message
    this.progressBar.style.width = `${(i / Math.max(1, total - 1)) * 100}%`
    this.scrubber.value = i
  }
}
