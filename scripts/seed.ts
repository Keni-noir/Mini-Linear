import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // service role bypasses RLS for seeding
)

async function seed() {
  // Get existing profiles to assign issues to
  const { data: profiles } = await supabase.from('profiles').select('id, name')

  if (!profiles || profiles.length === 0) {
    console.error('No profiles found — register at least one user first.')
    return
  }

  const you = profiles[0].id

  const issues = [
    { title: 'Fix login redirect loop', status: 'open', priority: 'high', due_date: '2026-06-15', assignee_id: you, created_by: you },
    { title: 'Add pagination to issues list', status: 'closed', priority: 'medium', due_date: '2026-06-01', assignee_id: you, created_by: you },
    { title: 'Update dashboard stat cards', status: 'in_progress', priority: 'medium', due_date: '2026-07-20', assignee_id: you, created_by: you },
    { title: 'Investigate slow query on issues table', status: 'open', priority: 'high', due_date: '2026-06-30', assignee_id: you, created_by: you },
    { title: 'Write API documentation', status: 'open', priority: 'low', due_date: '2026-08-01', assignee_id: you, created_by: you },
    { title: 'Set up CI pipeline', status: 'closed', priority: 'low', due_date: null, assignee_id: you, created_by: you },
    { title: 'Design empty states for issues list', status: 'open', priority: 'medium', due_date: '2026-06-20', assignee_id: null, created_by: you },
  ]

  const { error } = await supabase.from('issues').insert(issues)

  if (error) {
    console.error('Seed failed:', error.message)
  } else {
    console.log(`Seeded ${issues.length} issues.`)
  }
}

seed()