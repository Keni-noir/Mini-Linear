'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Profile = { id: string; name: string }

export default function NewIssuePage() {
  const router = useRouter()
  const supabase = createClient()

  const [profiles, setProfiles] = useState<Profile[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('open')
  const [priority, setPriority] = useState('medium')
  const [assigneeId, setAssigneeId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase
      .from('profiles')
      .select('id, name')
      .then(({ data }) => setProfiles(data ?? []))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await fetch('/api/issues', {
      method: 'POST',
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

    if (json.error) {
      setError(json.error)
      setLoading(false)
      return
    }

    router.push(`/issues/${json.data.id}`)
    router.refresh()
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-base font-medium mb-6">New issue</h1>

      {error && (
        <p className="text-sm mb-4" style={{ color: 'var(--color-danger)' }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Issue title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full bg-transparent text-lg outline-none border-b pb-2"
          style={{ borderColor: 'var(--color-border)' }}
        />

        <textarea
          placeholder="Add a description..."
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

        <div className="pt-4 flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="text-sm px-4 py-1.5 rounded-md text-white disabled:opacity-50"
            style={{ backgroundColor: 'var(--color-accent)' }}
          >
            {loading ? 'Creating...' : 'Create issue'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="text-sm px-4 py-1.5 rounded-md"
            style={{ color: 'var(--color-text-dim)' }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}