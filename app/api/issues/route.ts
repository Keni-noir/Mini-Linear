import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)

  const status = searchParams.get('status')
  const priority = searchParams.get('priority')
  const search = searchParams.get('search')
  const sort = searchParams.get('sort') === 'oldest' ? 'asc' : 'desc'
  const page = parseInt(searchParams.get('page') ?? '1')
  const limit = parseInt(searchParams.get('limit') ?? '20')
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from('issues')
    .select('*, assignee:assignee_id(id, name), creator:created_by(id, name)', { count: 'exact' })
    .order('created_at', { ascending: sort === 'asc' })
    .range(from, to)

  if (status) query = query.eq('status', status)
  if (priority) query = query.eq('priority', priority)
  if (search) query = query.ilike('title', `%${search}%`)

  const { data, error, count } = await query

  if (error) {
    return NextResponse.json({ data: null, error: error.message }, { status: 400 })
  }

  return NextResponse.json({ data, error: null, count, page, limit })
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ data: null, error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  if (!body.title || typeof body.title !== 'string') {
    return NextResponse.json({ data: null, error: 'Title is required' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('issues')
    .insert({
      title: body.title,
      description: body.description ?? null,
      status: body.status ?? 'open',
      priority: body.priority ?? 'medium',
      assignee_id: body.assignee_id ?? null,
      due_date: body.due_date ?? null,
      created_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ data: null, error: error.message }, { status: 400 })
  }

  return NextResponse.json({ data, error: null }, { status: 201 })
}