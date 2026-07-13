'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

type Issue = {
  id: string
  title: string
  status: string
  priority: string
  due_date: string | null
  assignee: { id: string; name: string } | null
}

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [count, setCount] = useState(0)

  const fetchIssues = useCallback(async () => {
    setLoading(true)
    setError(null)

    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (status) params.set('status', status)
    if (priority) params.set('priority', priority)
    params.set('sort', sort)
    params.set('page', String(page))
    params.set('limit', '10')

    const res = await fetch(`/api/issues?${params.toString()}`)
    const json = await res.json()

    if (json.error) {
      setError(json.error)
    } else {
      setIssues(json.data)
      setCount(json.count)
    }
    setLoading(false)
  }, [search, status, priority, sort, page])

  useEffect(() => {
    fetchIssues()
  }, [fetchIssues])

  function isOverdue(issue: Issue) {
    return (
      issue.due_date &&
      new Date(issue.due_date) < new Date() &&
      issue.status !== 'closed'
    )
  }

  const statusColor: Record<string, string> = {
    open: 'var(--color-text-dim)',
    in_progress: 'var(--color-warning)',
    closed: 'var(--color-success)',
  }

  const priorityColor: Record<string, string> = {
    low: 'var(--color-text-dim)',
    medium: 'var(--color-warning)',
    high: 'var(--color-danger)',
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-base font-medium">Issues</h1>
        <Link
          href="/issues/new"
          className="text-sm px-3 py-1.5 rounded-md text-white"
          style={{ backgroundColor: 'var(--color-accent)' }}
        >
          New issue
        </Link>
      </div>

      {/* Toolbar */}
      <div
        className="flex items-center gap-4 mb-2 pb-3 border-b"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <input
          type="text"
          placeholder="Search issues..."
          value={search}
          onChange={(e) => {
            setPage(1)
            setSearch(e.target.value)
          }}
          className="bg-transparent outline-none text-sm flex-1"
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1)
            setStatus(e.target.value)
          }}
          className="bg-transparent text-sm outline-none"
          style={{ color: 'var(--color-text-dim)' }}
        >
          <option value="">Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
        <select
          value={priority}
          onChange={(e) => {
            setPage(1)
            setPriority(e.target.value)
          }}
          className="bg-transparent text-sm outline-none"
          style={{ color: 'var(--color-text-dim)' }}
        >
          <option value="">Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="bg-transparent text-sm outline-none"
          style={{ color: 'var(--color-text-dim)' }}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {/* States */}
      {loading && (
        <p className="text-sm py-6" style={{ color: 'var(--color-text-dim)' }}>
          Loading...
        </p>
      )}
      {error && (
        <p className="text-sm py-6" style={{ color: 'var(--color-danger)' }}>
          {error}
        </p>
      )}
      {!loading && !error && issues.length === 0 && (
        <p className="text-sm py-6" style={{ color: 'var(--color-text-dim)' }}>
          No issues found. Create your first one.
        </p>
      )}

      {/* Rows */}
      {!loading && !error && (
        <div>
          {issues.map((issue) => (
            <Link
              key={issue.id}
              href={`/issues/${issue.id}`}
              className="flex items-center gap-3 px-2 py-2.5 border-b transition-colors"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: statusColor[issue.status] }}
                title={issue.status}
              />
              <span className="flex-1 text-sm truncate">{issue.title}</span>
              {isOverdue(issue) && (
                <span className="text-xs" style={{ color: 'var(--color-danger)' }}>
                  Overdue
                </span>
              )}
              <span className="text-xs w-14" style={{ color: priorityColor[issue.priority] }}>
                {issue.priority}
              </span>
              <span
                className="text-xs w-24 truncate text-right"
                style={{ color: 'var(--color-text-dim)' }}
              >
                {issue.assignee?.name ?? 'Unassigned'}
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6 text-sm">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="disabled:opacity-30"
          style={{ color: 'var(--color-text-dim)' }}
        >
          ← Previous
        </button>
        <span style={{ color: 'var(--color-text-dim)' }}>
          Page {page} of {Math.max(1, Math.ceil(count / 10))}
        </span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={page * 10 >= count}
          className="disabled:opacity-30"
          style={{ color: 'var(--color-text-dim)' }}
        >
          Next →
        </button>
      </div>
    </div>
  )
}