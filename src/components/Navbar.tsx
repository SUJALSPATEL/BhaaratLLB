'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { Scale, LayoutDashboard, Upload, LogOut, User } from 'lucide-react'

export default function Navbar() {
  const pathname = usePathname()
  const { data: session, status } = useSession()

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: 56,
      display: 'flex', alignItems: 'center',
      background: 'rgba(7,8,10,0.92)',
      backdropFilter: 'blur(24px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '0 40px' }}>

        {/* Logo */}
        <Link href={session ? '/dashboard' : '/'} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 28, height: 28, background: 'var(--white)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Scale size={14} color="#07080a" strokeWidth={2.2} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--white)', letterSpacing: '-0.02em' }}>Bhaarat</span>
            <span style={{ fontSize: 15, fontWeight: 400, color: 'var(--text-secondary)', letterSpacing: '-0.01em' }}>LLB</span>
          </div>
        </Link>

        {/* Center */}
        <div style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 500 }}>
          Legal Intelligence Platform
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>

          {status === 'loading' ? (
            /* Skeleton */
            <div style={{ width: 80, height: 28, borderRadius: 6, background: 'var(--surface-2)', border: '1px solid var(--border)' }} />

          ) : session ? (
            <>
              {/* Dashboard link */}
              <Link href="/dashboard" style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '6px 12px', borderRadius: 6,
                fontSize: 12, fontWeight: 500, textDecoration: 'none',
                color: pathname === '/dashboard' ? 'var(--text-primary)' : 'var(--text-muted)',
                background: pathname === '/dashboard' ? 'var(--surface-2)' : 'transparent',
                transition: 'all 0.15s',
              }}>
                <LayoutDashboard size={12} strokeWidth={1.8} />
                Dashboard
              </Link>

              <div style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 6px' }} />

              {/* Analyze button */}
              <Link href="/upload">
                <button className="btn btn-white" style={{ padding: '6px 14px', fontSize: 12 }}>
                  <Upload size={12} strokeWidth={2} />
                  Analyze Contract
                </button>
              </Link>

              <div style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 6px' }} />

              {/* User email pill */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '5px 10px', borderRadius: 6,
                background: 'var(--surface)', border: '1px solid var(--border)',
              }}>
                <User size={11} color="var(--text-muted)" strokeWidth={1.8} />
                <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-secondary)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {session.user?.email}
                </span>
              </div>

              {/* Sign out */}
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '5px 10px', borderRadius: 6,
                  fontSize: 11, fontWeight: 500, cursor: 'pointer',
                  background: 'none', border: '1px solid var(--border)',
                  color: 'var(--text-muted)', transition: 'all 0.15s',
                }}
                onMouseEnter={e => { (e.currentTarget).style.borderColor = 'rgba(248,113,113,0.3)'; (e.currentTarget).style.color = '#f87171' }}
                onMouseLeave={e => { (e.currentTarget).style.borderColor = 'var(--border)'; (e.currentTarget).style.color = 'var(--text-muted)' }}
              >
                <LogOut size={11} strokeWidth={1.8} />
                Sign out
              </button>
            </>

          ) : (
            /* Not signed in */
            <Link href="/login">
              <button style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 14px', borderRadius: 6,
                fontSize: 12, fontWeight: 500, cursor: 'pointer',
                background: 'var(--white)', border: 'none',
                color: '#07080a',
              }}>
                Sign in
              </button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
