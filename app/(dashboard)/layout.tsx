import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LogoutButton from './logout-button'
import SidebarLink from './sidebar-link'
import MobileSidebar from './mobile-sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('name, email')
    .eq('id', user.id)
    .single()

  const sidebarContent = (
    <>
      <div>
        <div
          className="px-4 py-4 border-b flex items-center gap-2"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="w-5 h-5 rounded" style={{ backgroundColor: 'var(--color-accent)' }} />
          <span className="text-sm font-medium">Tracker</span>
        </div>
        <nav className="px-2 py-3 space-y-0.5">
          <SidebarLink href="/dashboard" label="Dashboard" />
          <SidebarLink href="/issues" label="Issues" />
          <SidebarLink href="/issues/new" label="New issue" />
        </nav>
      </div>
      <div
        className="px-4 py-3 border-t flex items-center justify-between"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="min-w-0">
          <p className="text-xs truncate">{profile?.name ?? user.email}</p>
          <p className="text-xs truncate" style={{ color: 'var(--color-text-dim)' }}>
            {profile?.email ?? user.email}
          </p>
        </div>
        <LogoutButton />
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* Desktop/tablet sidebar — hidden below md breakpoint */}
      <aside
        className="hidden md:flex w-56 shrink-0 border-r flex-col justify-between"
        style={{ borderColor: 'var(--color-border)' }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile: hamburger + slide-out drawer */}
      <MobileSidebar>{sidebarContent}</MobileSidebar>

      <main className="flex-1 min-w-0">{children}</main>
    </div>
  )
}