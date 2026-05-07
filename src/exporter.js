export class Exporter {
  constructor(renderer) {
    this.renderer = renderer
    this.recording = false
    this._chunks = []
    this._recorder = null
  }

  start() {
    this._chunks = []
    const stream = this.renderer.domElement.captureStream(30)
    this._recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 8_000_000,
    })
    this._recorder.ondataavailable = e => { if (e.data.size > 0) this._chunks.push(e.data) }
    this._recorder.onstop = () => {
      const blob = new Blob(this._chunks, { type: 'video/webm' })
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(blob),
        download: 'reposaur.webm',
      })
      a.click()
      URL.revokeObjectURL(a.href)
    }
    this._recorder.start()
    this.recording = true
  }

  stop() {
    if (!this.recording) return
    this._recorder.stop()
    this.recording = false
  }
}
