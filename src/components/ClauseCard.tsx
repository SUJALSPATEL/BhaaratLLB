'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, AlertTriangle, Info, ShieldOff, Gavel } from 'lucide-react'

type Clause = { id: string; clause_index: number; title: string; text: string; clause_type: string }
type Risk = { clause_id: string; severity: string; risk_score: number; confidence_score: number; risk_category: string; risk_flags: string[]; plain_english_summary: string; real_world_consequences: string[]; why_risky: string }
type Negotiation = { clause_id: string; negotiation_points: string[]; safer_alternative: string; missing_protections: string[]; priority_level: string }

const SEV_COLOR: Record<string, string> = { high: '#f97316', medium: '#f59e0b', low: '#60a5fa', safe: '#4ade80' }
const SEV_BG: Record<string, string> = { high: 'rgba(249,115,22,0.07)', medium: 'rgba(245,158,11,0.07)', low: 'rgba(96,165,250,0.05)', safe: 'rgba(74,222,128,0.05)' }
const SEV_BD: Record<string, string> = { high: 'rgba(249,115,22,0.18)', medium: 'rgba(245,158,11,0.18)', low: 'rgba(96,165,250,0.14)', safe: 'rgba(74,222,128,0.14)' }

function ScoreBar({ score, severity }: { score: number; severity: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 2, borderRadius: 99, background: 'var(--surface-3)', overflow: 'hidden' }}>
        <div style={{ width: `${score}%`, height: '100%', background: SEV_COLOR[severity] || '#4a4a4a', borderRadius: 99, opacity: 0.8 }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color: SEV_COLOR[severity] || 'var(--text-muted)', letterSpacing: '-0.02em', minWidth: 32, textAlign: 'right' }}>
        {score}<span style={{ fontSize: 9, fontWeight: 400, color: 'var(--text-muted)' }}>/100</span>
      </span>
    </div>
  )
}

export function ClauseCard({ clause, risk, negotiation, isActive, onClick }: {
  clause: Clause; risk?: Risk; negotiation?: Negotiation; isActive: boolean; onClick: () => void
}) {
  const severity = risk?.severity || 'safe'
  const color = SEV_COLOR[severity]
  const bg = SEV_BG[severity]
  const bd = SEV_BD[severity]

  return (
    <div
      style={{
        marginBottom: 6, borderRadius: 10, overflow: 'hidden',
        border: `1px solid ${isActive ? bd : 'var(--border)'}`,
        background: isActive ? bg : 'var(--surface)',
        transition: 'all 0.18s ease',
      }}
    >
      {/* Header row */}
      <button
        onClick={onClick}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 12,
          padding: '13px 16px', background: 'transparent', border: 'none',
          cursor: 'pointer', textAlign: 'left',
        }}
      >
        {/* Risk bar */}
        <div style={{ width: 3, height: 36, borderRadius: 2, background: color, opacity: 0.7, flexShrink: 0 }} />

        {/* Title + type */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {clause.title || `Clause ${clause.clause_index}`}
            </span>
            {clause.clause_type && (
              <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--surface-3)', padding: '1px 6px', borderRadius: 3, flexShrink: 0 }}>
                {clause.clause_type.replace(/_/g, ' ').toUpperCase()}
              </span>
            )}
          </div>
          {risk && <ScoreBar score={risk.risk_score} severity={severity} />}
        </div>

        {/* Severity badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {risk?.risk_flags?.slice(0, 1).map(f => (
            <span key={f} style={{ fontSize: 9, color: 'var(--text-muted)', background: 'var(--surface-2)', border: '1px solid var(--border-subtle)', padding: '1px 6px', borderRadius: 3, display: 'none' }}>{f}</span>
          ))}
          <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color, background: bg, border: `1px solid ${bd}`, padding: '2px 7px', borderRadius: 4 }}>
            {severity.toUpperCase()}
          </span>
          <ChevronDown size={13} color="var(--text-muted)" style={{ transform: isActive ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
        </div>
      </button>

      {/* Expanded panel */}
      <AnimatePresence initial={false}>
        {isActive && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ borderTop: `1px solid ${bd}`, padding: '16px 16px 16px 31px' }}>
              {/* Clause text */}
              <div style={{ marginBottom: 16, padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 7, border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 7 }}>CONTRACT TEXT</div>
                <p className="clause-text">{clause.text}</p>
              </div>

              {risk && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                  {/* Why Risky */}
                  <div style={{ padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 7, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 7 }}>
                      <AlertTriangle size={10} color={color} strokeWidth={2} />
                      <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-muted)' }}>WHY THIS IS RISKY</span>
                    </div>
                    <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.65 }}>{risk.why_risky}</p>
                  </div>

                  {/* Plain English */}
                  <div style={{ padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 7, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 7 }}>
                      <Info size={10} color="var(--silver-dim)" strokeWidth={2} />
                      <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-muted)' }}>PLAIN ENGLISH</span>
                    </div>
                    <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.65 }}>{risk.plain_english_summary}</p>
                  </div>
                </div>
              )}

              {/* Risk flags */}
              {(risk?.risk_flags ?? []).length > 0 && (
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
                  <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--text-muted)', marginRight: 2 }}>FLAGS</span>
                  {(risk?.risk_flags ?? []).map(f => (
                    <span key={f} style={{ fontSize: 9, color, background: bg, border: `1px solid ${bd}`, padding: '2px 7px', borderRadius: 3, fontWeight: 600, letterSpacing: '0.05em' }}>{f}</span>
                  ))}
                </div>
              )}

              {/* Consequences */}
              {(risk?.real_world_consequences ?? []).length > 0 && (
                <div style={{ marginBottom: 12, padding: '12px 14px', background: `${bg}`, border: `1px solid ${bd}`, borderRadius: 7 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                    <ShieldOff size={10} color={color} strokeWidth={2} />
                    <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color }}>REAL-WORLD CONSEQUENCES</span>
                  </div>
                  {(risk?.real_world_consequences ?? []).map((c, i) => (
                    <div key={i} style={{ display: 'flex', gap: 7, marginBottom: 5 }}>
                      <span style={{ color, fontSize: 10, flexShrink: 0, marginTop: 2 }}>—</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{c}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Negotiation */}
              {negotiation && negotiation.negotiation_points?.length > 0 && (
                <div style={{ padding: '12px 14px', background: 'var(--surface-2)', border: '1px solid var(--border-subtle)', borderRadius: 7 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                    <Gavel size={10} color="var(--silver-dim)" strokeWidth={2} />
                    <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-muted)' }}>NEGOTIATION POINTS</span>
                    <span style={{ marginLeft: 'auto', fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', color: negotiation.priority_level === 'high' ? '#f97316' : negotiation.priority_level === 'medium' ? '#f59e0b' : 'var(--text-muted)', background: 'var(--surface-3)', padding: '1px 6px', borderRadius: 3 }}>
                      {negotiation.priority_level?.toUpperCase()} PRIORITY
                    </span>
                  </div>
                  {negotiation.negotiation_points.map((p, i) => (
                    <div key={i} style={{ display: 'flex', gap: 7, marginBottom: 6 }}>
                      <span style={{ color: 'var(--silver-dim)', fontSize: 10, flexShrink: 0, marginTop: 2 }}>›</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p}</span>
                    </div>
                  ))}
                  {negotiation.safer_alternative && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 6 }}>SAFER REWRITE</div>
                      <p style={{ fontSize: 11, color: 'var(--silver-dim)', lineHeight: 1.65, fontFamily: 'JetBrains Mono, monospace' }}>"{negotiation.safer_alternative}"</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
