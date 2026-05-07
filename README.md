# 🦕 Reposaur

**Watch any GitHub repo evolve as a living 3D organism.**

Files grow, shrink, branch, and die — rendered in real time with Three.js. Purely visual, immediately shareable as a video.

![Reposaur demo](https://raw.githubusercontent.com/k08t00mian/reposaur/main/assets/demo.gif)

---

## ✨ Features

- **Living files** — every file is a 3D organism. Size = file size. Activity = growth bursts.
- **Full git history** — plays back every commit, oldest to newest, with smooth animations.
- **Color by type** — `.js` glows gold, `.py` blue, `.rs` amber, `.md` green… 20+ languages.
- **Directory clusters** — files in the same folder live together on the 3D landscape.
- **Bloom post-processing** — cinematic glow via UnrealBloomPass.
- **One-click export** — record as WebM and share instantly.
- **No backend** — pure client-side. GitHub API only. Your token never leaves the browser.

---

## 🚀 Quick Start

```bash
git clone https://github.com/k08t00mian/reposaur
cd reposaur
npm install
npm run dev
```

Open `http://localhost:5173`, paste any GitHub repo URL, and watch it come alive.

> **Tip:** Paste a GitHub personal access token to raise the API rate limit from 60 to 5,000 requests/hour.

---

## 🎥 How to Export

1. Click **⏺ Record** to start capturing
2. Let the timeline play
3. Click **⏹ Stop** — a `.webm` file downloads automatically
4. Convert to GIF with [ezgif.com](https://ezgif.com) or ffmpeg

---

## 🛠 Tech Stack

| | |
|---|---|
| **3D rendering** | [Three.js](https://threejs.org) |
| **Post-processing** | UnrealBloomPass |
| **Data source** | GitHub REST API v3 |
| **Bundler** | Vite |
| **Export** | MediaRecorder API |

---

## 🗺 Roadmap

- [ ] Share by URL (`?repo=owner/name`)
- [ ] Per-directory color themes
- [ ] Sound design (each commit plays a note)
- [ ] Contributor mode — organisms per author
- [ ] Self-hosted mode with local `git log` parsing

---

## 🤝 Contributing

PRs welcome! Open an issue first for large changes.

---

## 📄 License

[AGPL-3.0](LICENSE) — free to use, fork, and modify. If you run it as a hosted service, you must open-source your changes.

---

<p align="center">Made with ♥ by <a href="https://github.com/k08t00mian">k08t00mian</a></p>
