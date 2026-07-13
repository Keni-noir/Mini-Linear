import Link from 'next/link'

export default function LandingPage() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}
    >
      {/* Nav */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded" style={{ backgroundColor: 'var(--color-accent)' }} />
          <span className="text-sm font-medium">Tracker</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm" style={{ color: 'var(--color-text-dim)' }}>
            Log in
          </Link>
          <Link
            href="/register"
            className="text-sm px-3 py-1.5 rounded-md text-white"
            style={{ backgroundColor: 'var(--color-accent)' }}
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6">
        <p className="text-sm mb-3" style={{ color: 'var(--color-text-dim)' }}>
          Issue tracking, without the noise
        </p>
        <h1 className="text-4xl md:text-5xl font-medium max-w-2xl leading-tight mb-6">
          Track issues.<br />Ship faster.
        </h1>
        <p className="text-sm max-w-md mb-8" style={{ color: 'var(--color-text-dim)' }}>
          Create, assign, and resolve issues with a fast, focused workflow built for small teams.
        </p>
        <div className="flex items-center gap-3">
          <Link
            href="/register"
            className="text-sm px-5 py-2 rounded-md text-white"
            style={{ backgroundColor: 'var(--color-accent)' }}
          >
            Create an account
          </Link>
          <Link
            href="/login"
            className="text-sm px-5 py-2 rounded-md border"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
          >
            Log in
          </Link>
        </div>
      </main>

      {/* Footer preview strip — mimics the app's own row style, so the landing page previews the product itself */}
      <div
        className="px-6 pb-10 max-w-lg mx-auto w-full"
      >
        <div
          className="border rounded-lg overflow-hidden"
          style={{ borderColor: 'var(--color-border)' }}
        >
          {[
            { title: 'Fix login redirect loop', status: 'var(--color-text-dim)', priority: 'high' },
            { title: 'Add pagination to issues list', status: 'var(--color-success)', priority: 'medium' },
            { title: 'Update dashboard stat cards', status: 'var(--color-warning)', priority: 'medium' },
          ].map((row, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3 border-b last:border-b-0 text-left"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: row.status }}
              />
              <span className="flex-1 text-sm truncate">{row.title}</span>
              <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>
                {row.priority}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}