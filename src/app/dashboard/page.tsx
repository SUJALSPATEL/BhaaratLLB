'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FileText, AlertTriangle, Upload, ArrowRight, BarChart2, CheckCircle, Loader2, Clock } from 'lucide-react'

type Contract = {
  id: string; name: string; status: string; contract_type: string
  overall_risk_score: number; overall_risk_level: string
  created_at: string; party_a: string; party_b: string
}

const RISK_COLOR: Record<string, string> = { high: '#f97316', medium: '#f59e0b', low: '#60a5fa', safe: '#4ade80' }
const RISK_BG: Record<string, string> = { high: 'rgba(249,115,22,0.07)', medium: 'rgba(245,158,11,0.07)', low: 'rgba(96,165,250,0.05)', safe: 'rgba(74,222,128,0.05)' }
const RISK_BD: Record<string, string> = { high: 'rgba(249,115,22,0.18)', medium: 'rgba(245,158,11,0.18)', low: 'rgba(96,165,250,0.14)', safe: 'rgba(74,222,128,0.14)' }

function StatusDot({ status }: { status: string }) {
  if (status === 'complete') return <CheckCircle size={12} color="#4ade80" strokeWidth={2} />
  if (status === 'processing') return <Loader2 size={12} color="#f59e0b" style={{ animation: 'spin 1s linear infinite' }} />
  if (status === 'failed') return <AlertTriangle size={12} color="#f87171" />
  return <Clock size={12} color="var(--text-muted)" />
}

function ScoreRing({ score, level }: { score: number; level: string }) {
  const color = RISK_COLOR[level] || 'var(--text-muted)'
  const r = 16, c = 2 * Math.PI * r
  const dashArray = `${(score / 100) * c} ${c}`
  return (
    <div style={{ position: 'relative', width: 44, height: 44 }}>
      <svg width="44" height="44" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--surface-3)" strokeWidth={2.5} />
        <circle cx="22" cy="22" r={r} fill="none" stroke={color} strokeWidth={2.5}
          strokeDasharray={dashArray} strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.8s ease', opacity: 0.8 }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 10, fontWeight: 700, color, letterSpacing: '-0.02em' }}>{score}</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/contracts').then(r => r.json()).then(d => {
      setContracts(d.contracts || [])
      setLoading(false)
    })
  }, [])

  const completed = contracts.filter(c => c.status === 'complete')
  const highRisk = completed.filter(c => c.overall_risk_level === 'high').length
  const avgScore = completed.length ? Math.round(completed.reduce((a, c) => a + c.overall_risk_score, 0) / completed.length) : 0

  const STATS = [
    { label: 'Total Contracts', value: contracts.length, icon: FileText },
    { label: 'High Risk', value: highRisk, icon: AlertTriangle, color: highRisk > 0 ? '#f97316' : undefined },
    { label: 'Analyzed', value: completed.length, icon: CheckCircle, color: completed.length > 0 ? '#4ade80' : undefined },
    { label: 'Avg Risk Score', value: avgScore ? `${avgScore}/100` : '—', icon: BarChart2, color: avgScore > 60 ? '#f97316' : avgScore > 30 ? '#f59e0b' : avgScore > 0 ? '#4ade80' : undefined },
  ]

  return (
    <div style={{ paddingTop: 56, minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid var(--border-subtle)', padding: '28px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', maxWidth: 1280, margin: '0 auto' }}>
        <div>
          <div className="text-label" style={{ marginBottom: 8 }}>Operations</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--white)' }}>Contract Dashboard</h1>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>All analyzed contracts and risk summaries</p>
        </div>
        <Link href="/upload">
          <button className="btn btn-white" style={{ padding: '9px 18px', fontSize: 12 }}>
            <Upload size={12} strokeWidth={2} />
            Analyze Contract
          </button>
        </Link>
      </div>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 28px' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 32 }}>
          {STATS.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '20px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                <s.icon size={12} color="var(--text-muted)" strokeWidth={1.8} />
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--text-muted)' }}>{s.label.toUpperCase()}</span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.04em', color: s.color || 'var(--white)', fontVariantNumeric: 'tabular-nums' }}>{s.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Contracts table */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
          {/* Table header */}
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={13} color="var(--silver-dim)" strokeWidth={1.8} />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Analyzed Contracts</span>
            </div>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{contracts.length} total</span>
          </div>

          {/* Column headers */}
          {contracts.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 100px 80px 44px', gap: 0, padding: '8px 24px', borderBottom: '1px solid var(--border-subtle)' }}>
              {['Document', 'Type', 'Status', 'Risk', ''].map(h => (
                <div key={h} style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-faint)', textTransform: 'uppercase' }}>{h}</div>
              ))}
            </div>
          )}

          {loading ? (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <Loader2 size={20} color="var(--text-muted)" style={{ animation: 'spin 1s linear infinite', marginBottom: 12 }} />
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Loading contracts...</div>
            </div>
          ) : contracts.length === 0 ? (
            <div style={{ padding: '80px 24px', textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <FileText size={18} color="var(--text-muted)" strokeWidth={1.5} />
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>No contracts analyzed yet</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 24 }}>Upload your first contract to get started</div>
              <Link href="/upload">
                <button className="btn btn-white" style={{ padding: '9px 18px', fontSize: 12 }}>
                  <Upload size={12} strokeWidth={2} />
                  Analyze Your First Contract
                </button>
              </Link>
            </div>
          ) : (
            contracts.map((contract, i) => (
              <motion.div key={contract.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                <Link href={`/analyze/${contract.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 140px 100px 80px 44px',
                    padding: '14px 24px', alignItems: 'center',
                    borderBottom: i < contracts.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    transition: 'background 0.15s', cursor: 'pointer',
                  }}
                    onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-2)'}
                    onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = 'transparent'}
                  >
                    {/* Name */}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 2 }}>{contract.name}</div>
                      {contract.party_a && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{contract.party_a} · {contract.party_b}</div>}
                    </div>
                    {/* Type */}
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{contract.contract_type || '—'}</div>
                    {/* Status */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <StatusDot status={contract.status} />
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{contract.status}</span>
                    </div>
                    {/* Risk score ring */}
                    <div>
                      {contract.status === 'complete'
                        ? <ScoreRing score={contract.overall_risk_score} level={contract.overall_risk_level} />
                        : <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>—</span>
                      }
                    </div>
                    {/* Arrow */}
                    <ArrowRight size={13} color="var(--text-muted)" />
                  </div>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
