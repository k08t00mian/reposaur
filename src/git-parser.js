import { fetchTree } from './github.js'

export async function buildSnapshots(owner, repo, commits, onProgress) {
  const snapshots = []
  let prevFiles = new Map()

  for (let i = 0; i < commits.length; i++) {
    const commit = commits[i]
    onProgress?.(i, commits.length, commit)

    let tree
    try {
      tree = await fetchTree(owner, repo, commit.commit.tree.sha)
    } catch {
      continue
    }

    const curr = new Map()
    for (const f of tree) curr.set(f.path, { size: f.size || 0, sha: f.sha })

    const files = []
    for (const [path, c] of curr) {
      const p = prevFiles.get(path)
      if (!p) files.push({ path, status: 'added', size: c.size })
      else if (p.sha !== c.sha) files.push({ path, status: 'modified', size: c.size })
      else files.push({ path, status: 'unchanged', size: c.size })
    }
    for (const [path] of prevFiles) {
      if (!curr.has(path)) files.push({ path, status: 'deleted', size: 0 })
    }

    snapshots.push({
      sha: commit.sha,
      message: commit.commit.message.split('\n')[0].slice(0, 80),
      author: commit.commit.author.name,
      date: new Date(commit.commit.author.date),
      files,
    })

    prevFiles = curr
  }

  return snapshots
}

export function extOf(path) {
  const i = path.lastIndexOf('.')
  return i > 0 ? path.slice(i + 1).toLowerCase() : ''
}

export function dirOf(path) {
  const i = path.lastIndexOf('/')
  return i > 0 ? path.slice(0, i) : '__root__'
}
