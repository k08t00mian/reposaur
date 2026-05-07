const BASE = 'https://api.github.com'
let _token = null

export function setToken(t) { _token = t }

function headers() {
  const h = { Accept: 'application/vnd.github+json' }
  if (_token) h['Authorization'] = `Bearer ${_token}`
  return h
}

async function get(url) {
  const res = await fetch(url, { headers: headers() })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || `HTTP ${res.status}`)
  }
  return res.json()
}

export async function fetchCommits(owner, repo, max = 200) {
  const all = []
  let url = `${BASE}/repos/${owner}/${repo}/commits?per_page=100`
  while (url && all.length < max) {
    const res = await fetch(url, { headers: headers() })
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`)
    const data = await res.json()
    all.push(...data)
    url = parseNext(res.headers.get('Link'))
  }
  return all.slice(0, max).reverse()
}

export async function fetchTree(owner, repo, sha) {
  const data = await get(`${BASE}/repos/${owner}/${repo}/git/trees/${sha}?recursive=1`)
  return (data.tree || []).filter(f => f.type === 'blob')
}

function parseNext(link) {
  if (!link) return null
  const m = link.match(/<([^>]+)>;\s*rel="next"/)
  return m ? m[1] : null
}

export function parseRepoUrl(url) {
  const m = url.match(/github\.com\/([^/\s]+)\/([^/\s?#]+?)(?:\.git)?(?:[/?#]|$)/)
  if (!m) throw new Error('Invalid GitHub URL — expected https://github.com/owner/repo')
  return { owner: m[1], repo: m[2] }
}
