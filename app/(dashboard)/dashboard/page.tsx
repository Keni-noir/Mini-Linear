import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: issues, error } = await supabase
    .from('issues')
    .select('id, status, due_date')

  if (error) {
    return <p className="text-red-600 p-8">Failed to load dashboard: {error.message}</p>
  }

  const total = issues.length
  const open = issues.filter((i) => i.status === 'open').length
  const closed = issues.filter((i) => i.status === 'closed').length
  const overdue = issues.filter(
    (i) => i.due_date && new Date(i.due_date) < new Date() && i.status !== 'closed'
  ).length

  const stats = [
    { label: 'Total Issues', value: total },
    { label: 'Open Issues', value: open },
    { label: 'Closed Issues', value: closed },
    { label: 'Overdue Issues', value: overdue },
  ]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}