'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Profile = { id: string; name: string }

export default function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const supabase = createClient()

  const [profiles, setProfiles] = useState<Profile[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('open')
  const [priority, setPriority] = useState('medium')
  const [assigneeId, setAssigneeId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    supabase.from('profiles').select('id, name').then(({ data }) => setProfiles(data ?? []))

    fetch(`/api/issues/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.error) {
          setError(json.error)
        } else {
          const issue = json.data
          setTitle(issue.title)
          setDescription(issue.description ?? '')
          setStatus(issue.status)
          setPriority(issue.priority)
          setAssigneeId(issue.assignee_id ?? '')
          setDueDate(issue.due_date ?? '')
        }
        setLoading(false)
      })
  }, [id])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const res = await fetch(`/api/issues/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description: description || null,
        status,
        priority,
        assignee_id: assigneeId || null,
        due_date: dueDate || null,
      }),
    })

    const json = await res.json()
    setSaving(false)

    if (json.error) {
      setError(json.error)
      return
    }

    router.push('/issues')
    router.refresh()
  }

  async function handleDelete() {
    if (!confirm('Delete this issue? This cannot be undone.')) return

    const res = await fetch(`/api/issues/${id}`, { method: 'DELETE' })
    const json = await res.json()

    if (json.error) {
      setError(json.error)
      return
    }

    router.push('/issues')
    router.refresh()
  }

  if (loading) {
    return (
      <p className="p-8 text-sm" style={{ color: 'var(--color-text-dim)' }}>
        Loading...
      </p>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      {error && (
        <p className="text-sm mb-4" style={{ color: 'var(--color-danger)' }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full bg-transparent text-lg outline-none border-b pb-2"
          style={{ borderColor: 'var(--color-border)' }}
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full bg-transparent text-sm outline-none resize-none"
          style={{ color: 'var(--color-text-dim)' }}
        />

        <div className="flex flex-wrap gap-3 pt-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="text-sm rounded-md px-3 py-1.5 border bg-transparent"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="text-sm rounded-md px-3 py-1.5 border bg-transparent"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <option value="low">Low priority</option>
            <option value="medium">Medium priority</option>
            <option value="high">High priority</option>
          </select>

          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="text-sm rounded-md px-3 py-1.5 border bg-transparent"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <option value="">Unassigned</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="text-sm rounded-md px-3 py-1.5 border bg-transparent"
            style={{ borderColor: 'var(--color-border)' }}
          />
        </div>

        <div className="pt-4 flex gap-2 justify-between">
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="text-sm px-4 py-1.5 rounded-md text-white disabled:opacity-50"
              style={{ backgroundColor: 'var(--color-accent)' }}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={() => router.push('/issues')}
              className="text-sm px-4 py-1.5 rounded-md"
              style={{ color: 'var(--color-text-dim)' }}
            >
              Cancel
            </button>
          </div>
          <button
            type="button"
            onClick={handleDelete}
            className="text-sm px-4 py-1.5 rounded-md"
            style={{ color: 'var(--color-danger)' }}
          >
            Delete
          </button>
        </div>
      </form>
    </div>
  )
}