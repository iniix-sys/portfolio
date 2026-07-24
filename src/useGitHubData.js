import { useEffect, useRef, useState } from 'react'
import { GITHUB_USERNAME, POLL_INTERVAL_MS } from './config'

const API_BASE = 'https://api.github.com'

async function fetchAllRepos(username, signal) {
  const repos = []
  let page = 1

  while (true) {
    const res = await fetch(
      `${API_BASE}/users/${username}/repos?per_page=100&page=${page}&sort=updated`,
      { signal, headers: { Accept: 'application/vnd.github+json' } },
    )

    if (!res.ok) {
      if (res.status === 403) {
        throw new Error('GitHub API rate limit exceeded. Try again shortly.')
      }
      if (res.status === 404) {
        throw new Error(`GitHub user "${username}" not found.`)
      }
      throw new Error(`GitHub API error: ${res.status}`)
    }

    const batch = await res.json()
    repos.push(...batch)

    if (batch.length < 100) break
    page += 1
  }

  return repos
}

async function fetchUser(username, signal) {
  const res = await fetch(`${API_BASE}/users/${username}`, { signal })
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`)
  return res.json()
}

export function useGitHubData() {
  const [repos, setRepos] = useState([])
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState(null)
  const [lastSynced, setLastSynced] = useState(null)
  const controllerRef = useRef(null)

  async function load() {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    try {
      const [userData, repoData] = await Promise.all([
        fetchUser(GITHUB_USERNAME, controller.signal),
        fetchAllRepos(GITHUB_USERNAME, controller.signal),
      ])
      setUser(userData)
      setRepos(repoData.filter((r) => !r.fork))
      setStatus('ready')
      setError(null)
      setLastSynced(new Date())
    } catch (err) {
      if (err.name === 'AbortError') return
      setError(err.message)
      setStatus((prev) => (prev === 'ready' ? 'ready' : 'error'))
    }
  }

  useEffect(() => {
    load()

    const interval = setInterval(load, POLL_INTERVAL_MS)

    const onFocus = () => load()
    window.addEventListener('focus', onFocus)

    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', onFocus)
      controllerRef.current?.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { repos, user, status, error, lastSynced, refresh: load }
}
