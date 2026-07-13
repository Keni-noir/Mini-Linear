'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function SidebarLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname()
  const isActive = pathname === href

  return (
    <Link
      href={href}
      className="block px-2 py-1.5 rounded text-sm transition-colors"
      style={{
        color: isActive ? 'var(--color-text)' : 'var(--color-text-dim)',
        backgroundColor: isActive ? 'var(--color-surface)' : 'transparent',
      }}
    >
      {label}
    </Link>
  )
}