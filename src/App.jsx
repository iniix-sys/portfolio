import { useMemo, useState } from 'react'
import { useGitHubData } from './useGitHubData'
import RepoCard from './RepoCard'
import { GITHUB_USERNAME } from './config'

const SORTS = {
  updated: (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at),
  stars: (a, b) => b.stargazers_count - a.stargazers_count,
  name: (a, b) => a.name.localeCompare(b.name),
}

const fieldClass =
  'rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text-h)] outline-none transition focus:border-[var(--accent-border)]'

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
    <div className="flex-1 px-6 py-10 sm:px-10">
      <header className="mb-10 flex flex-col items-center gap-3 text-center">
        {user?.avatar_url && (
          <img
            src={user.avatar_url}
            alt={user.login}
            className="h-16 w-16 rounded-full border border-[var(--border)]"
          />
        )}
        <h1 className="!my-0">{user?.name || GITHUB_USERNAME}</h1>
        <p className="max-w-md text-[var(--text)]">
          {user?.bio || `@${GITHUB_USERNAME}`}
        </p>
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm text-[var(--text-h)] transition hover:border-[var(--accent-border)] hover:bg-[var(--accent-bg)] hover:text-[var(--accent)]"
        >
          View GitHub profile
        </a>
      </header>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder="Search repositories…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${fieldClass} w-full placeholder:text-[var(--text)] sm:max-w-xs`}
        />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className={fieldClass}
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
          className={fieldClass}
        >
          <option value="updated">Recently updated</option>
          <option value="stars">Most stars</option>
          <option value="name">Name (A–Z)</option>
        </select>

        <div className="flex items-center gap-2 text-xs text-[var(--text)] sm:ml-auto">
          {lastSynced && <span>Synced {lastSynced.toLocaleTimeString()}</span>}
          <button
            onClick={refresh}
            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-[var(--text-h)] transition hover:border-[var(--accent-border)] hover:bg-[var(--accent-bg)]"
          >
            Refresh
          </button>
        </div>
      </div>

      {status === 'loading' && (
        <p className="py-16 text-center text-[var(--text)]">Loading repositories…</p>
      )}

      {error && (
        <p className="mb-6 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-bg)] px-4 py-3 text-sm text-[var(--text-h)]">
          {error}
        </p>
      )}

      {status === 'ready' && filtered.length === 0 && (
        <p className="py-16 text-center text-[var(--text)]">No repositories match.</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>

      <footer className="mt-16 pb-4 text-center text-xs text-[var(--text)]">
        Data fetched live from the GitHub API — new repositories appear automatically.
      </footer>
    </div>
  )
}
