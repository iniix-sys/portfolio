import { languageColor } from './languageColors'

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000)
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [name, secs] of units) {
    const value = Math.floor(seconds / secs)
    if (value >= 1) return `${value} ${name}${value > 1 ? 's' : ''} ago`
  }
  return 'just now'
}

export default function RepoCard({ repo }) {
  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col justify-between rounded-xl border border-[var(--border)] p-5 text-left no-underline transition hover:border-[var(--accent-border)]"
      style={{ boxShadow: 'none' }}
      onMouseEnter={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow)')}
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="!my-0 !text-[20px] break-words text-[var(--text-h)] group-hover:text-[var(--accent)]">
            {repo.name}
          </h2>
          {repo.private && (
            <span className="counter shrink-0">Private</span>
          )}
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-[var(--text)]">
          {repo.description || 'No description provided.'}
        </p>
        {repo.topics?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {repo.topics.slice(0, 4).map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-bg)] px-2 py-0.5 text-xs text-[var(--accent)]"
              >
                {topic}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {repo.language && (
          <span className="counter">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: languageColor(repo.language) }}
            />
            {repo.language}
          </span>
        )}
        <span className="counter">★ {repo.stargazers_count}</span>
        <span className="counter">⑂ {repo.forks_count}</span>
        <span className="ml-auto text-xs text-[var(--text)]">
          Updated {timeAgo(repo.pushed_at)}
        </span>
      </div>
    </a>
  )
}
