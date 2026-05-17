'use client'
import { useMemo, useState } from 'react'
import { FileText, Search } from 'lucide-react'

type Clause = { id: string; clause_index: number; title: string; text: string; clause_type: string }
type Risk = { clause_id: string; severity: string; risk_score: number }

const SEVERITY_BG: Record<string, string> = {
  high: 'rgba(239,68,68,0.18)',
  medium: 'rgba(245,158,11,0.15)',
  low: 'rgba(59,130,246,0.13)',
  safe: 'rgba(16,185,129,0.1)',
}
const SEVERITY_UNDERLINE: Record<string, string> = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#3b82f6',
  safe: '#10b981',
}

export function DocumentViewer({
  rawText,
  clauses,
  risks,
  activeClauseId,
  onClauseClick,
}: {
  rawText: string
  clauses: Clause[]
  risks: Risk[]
  activeClauseId: string | null
  onClauseClick: (id: string) => void
}) {
  const [search, setSearch] = useState('')

  const getRisk = (clauseId: string) => risks.find(r => r.clause_id === clauseId)

  // Build highlighted segments from clause texts found in raw text
  const segments = useMemo(() => {
    if (!rawText || clauses.length === 0) return [{ text: rawText || '', clauseId: null as string | null }]

    // Map each clause to its position in rawText
    const positions: Array<{ start: number; end: number; clauseId: string; severity: string }> = []

    for (const clause of clauses) {
      // Try to find the clause text in the raw text (first 150 chars for matching)
      const snippet = clause.text.slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      try {
        const regex = new RegExp(snippet.slice(0, 80), 'i')
        const match = rawText.match(regex)
        if (match && match.index !== undefined) {
          const risk = getRisk(clause.id)
          positions.push({
            start: match.index,
            end: Math.min(match.index + clause.text.length, rawText.length),
            clauseId: clause.id,
            severity: risk?.severity || 'safe',
          })
        }
      } catch { /* skip if regex fails */ }
    }

    // Sort by start position
    positions.sort((a, b) => a.start - b.start)

    // Build non-overlapping segments
    const result: Array<{ text: string; clauseId: string | null; severity?: string }> = []
    let cursor = 0

    for (const pos of positions) {
      if (pos.start > cursor) {
        result.push({ text: rawText.slice(cursor, pos.start), clauseId: null })
      }
      if (pos.start >= cursor) {
        result.push({ text: rawText.slice(pos.start, pos.end), clauseId: pos.clauseId, severity: pos.severity })
        cursor = pos.end
      }
    }

    if (cursor < rawText.length) {
      result.push({ text: rawText.slice(cursor), clauseId: null })
    }

    return result
  }, [rawText, clauses, risks])

  const displayText = search
    ? rawText.slice(0, 8000)
    : rawText.slice(0, 8000)

  if (!rawText) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
        <FileText size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
        <p style={{ fontSize: 13 }}>Document text not available</p>
      </div>
    )
  }

  return (
    <div className="glass-card" style={{ overflow: 'hidden', height: 700, display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <FileText size={13} color="#6366f1" />
        <span style={{ fontSize: 13, fontWeight: 600 }}>Original Document</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ position: 'relative' }}>
            <Search size={11} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input-field"
              style={{ paddingLeft: 28, width: 180, height: 30, fontSize: 12 }}
              placeholder="Search text..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ padding: '8px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'High Risk', color: '#ef4444' },
          { label: 'Medium', color: '#f59e0b' },
          { label: 'Low Risk', color: '#3b82f6' },
          { label: 'Safe', color: '#10b981' },
        ].map(({ label, color }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 20, height: 3, borderRadius: 2, background: color }} />
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Document text */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px' }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, lineHeight: 1.9, color: 'var(--text-secondary)' }}>
          {segments.map((seg, i) => {
            if (!seg.clauseId) {
              // Plain text — highlight search
              if (search && seg.text.toLowerCase().includes(search.toLowerCase())) {
                const idx = seg.text.toLowerCase().indexOf(search.toLowerCase())
                return (
                  <span key={i}>
                    {seg.text.slice(0, idx)}
                    <mark style={{ background: 'rgba(245,158,11,0.3)', color: '#fde68a', borderRadius: 2 }}>
                      {seg.text.slice(idx, idx + search.length)}
                    </mark>
                    {seg.text.slice(idx + search.length)}
                  </span>
                )
              }
              return <span key={i}>{seg.text}</span>
            }

            const isActive = activeClauseId === seg.clauseId
            const sev = seg.severity || 'safe'
            return (
              <span
                key={i}
                onClick={() => onClauseClick(seg.clauseId!)}
                style={{
                  background: isActive ? SEVERITY_BG[sev] : `${SEVERITY_BG[sev]}88`,
                  borderBottom: `2px solid ${SEVERITY_UNDERLINE[sev]}`,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  padding: '1px 2px',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  outline: isActive ? `1px solid ${SEVERITY_UNDERLINE[sev]}40` : 'none',
                }}
                title={`Click to view clause analysis`}
              >
                {seg.text}
              </span>
            )
          })}
          {rawText.length > 8000 && (
            <div style={{ marginTop: 16, padding: '8px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: 8, fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
              Showing first 8,000 characters · Full text stored in database
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
