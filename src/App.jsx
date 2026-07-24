import { useMemo, useState } from 'react'
import { useGitHubData } from './useGitHubData'
import RepoCard from './RepoCard'
import { GITHUB_USERNAME } from './config'

const SORTS = {
  updated: (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at),
  stars: (a, b) => b.stargazers_count - a.stargazers_count,
  name: (a, b) => a.name.localeCompare(b.name),
}

export default function App() {
  const { repos, user, status, error, lastSynced, refresh } = useGitHubData()
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('all')
  const [sortKey, setSortKey] = useState('updated')

  const languages = useMemo(() => {
    const set = new Set(repos.map((r) => r.language).filter(Boolean))
    return ['all', ...Array.from(set).sort()]
  }, [repos])

  const filtered = useMemo(() => {
    return repos
      .filter((r) => language === 'all' || r.language === language)
      .filter((r) =>
        (r.name + ' ' + (r.description || ''))
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
      .sort(SORTS[sortKey])
  }, [repos, language, query, sortKey])

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {user?.avatar_url && (
            <img
              src={user.avatar_url}
              alt={user.login}
              className="h-14 w-14 rounded-full border border-neutral-800"
            />
          )}
          <div>
            <h1 className="text-xl font-semibold text-white">
              {user?.name || GITHUB_USERNAME}
            </h1>
            <p className="text-sm text-neutral-400">
              {user?.bio || `@${GITHUB_USERNAME}`}
            </p>
          </div>
        </div>
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-200 hover:border-neutral-500"
        >
          View GitHub profile
        </a>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder="Search repositories…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-500 focus:outline-none sm:max-w-xs"
        />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:border-neutral-500 focus:outline-none"
        >
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang === 'all' ? 'All languages' : lang}
            </option>
          ))}
        </select>
        <select
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value)}
          className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:border-neutral-500 focus:outline-none"
        >
          <option value="updated">Recently updated</option>
          <option value="stars">Most stars</option>
          <option value="name">Name (A–Z)</option>
        </select>

        <div className="sm:ml-auto flex items-center gap-2 text-xs text-neutral-500">
          {lastSynced && <span>Synced {lastSynced.toLocaleTimeString()}</span>}
          <button
            onClick={refresh}
            className="rounded-lg border border-neutral-800 px-3 py-1.5 text-neutral-300 hover:border-neutral-600"
          >
            Refresh
          </button>
        </div>
      </div>

      {status === 'loading' && (
        <p className="py-16 text-center text-neutral-500">Loading repositories…</p>
      )}

      {error && (
        <p className="mb-6 rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {status === 'ready' && filtered.length === 0 && (
        <p className="py-16 text-center text-neutral-500">No repositories match.</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>

      <footer className="mt-16 text-center text-xs text-neutral-600">
        Data fetched live from the GitHub API — new repositories appear automatically.
      </footer>
    </div>
  )
}
