'use client'
import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, FileText, Loader2, AlertTriangle, RefreshCw, LayoutDashboard, MessageSquare, BarChart2, List, ScrollText } from 'lucide-react'
import { ClauseCard } from '@/components/ClauseCard'
import { RiskDashboard } from '@/components/RiskDashboard'
import { ScenarioChat } from '@/components/ScenarioChat'
import { DocumentViewer } from '@/components/DocumentViewer'

type Contract = { id: string; name: string; status: string; contract_type: string; overall_risk_score: number; overall_risk_level: string; executive_summary: string; party_a: string; party_b: string; raw_text: string }
type Clause = { id: string; clause_index: number; title: string; text: string; clause_type: string }
type Risk = { clause_id: string; severity: string; risk_score: number; confidence_score: number; risk_category: string; risk_flags: string[]; plain_english_summary: string; real_world_consequences: string[]; why_risky: string }
type Negotiation = { clause_id: string; negotiation_points: string[]; safer_alternative: string; missing_protections: string[]; priority_level: string }
type Report = { financial_risk_score: number; privacy_risk_score: number; employment_risk_score: number; ip_risk_score: number; compliance_risk_score: number; high_risk_clauses: number; medium_risk_clauses: number; low_risk_clauses: number; safe_clauses: number; key_findings: string[]; immediate_actions: string[] }

type Tab = 'clauses' | 'document' | 'dashboard' | 'scenario'
type Filter = 'all' | 'high' | 'medium' | 'low' | 'safe'

const RISK_COLOR: Record<string, string> = { high: '#ef4444', medium: '#f59e0b', low: '#3b82f6', safe: '#10b981', unknown: '#64748b' }

export default function AnalyzePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [contract, setContract] = useState<Contract | null>(null)
  const [clauses, setClauses] = useState<Clause[]>([])
  const [risks, setRisks] = useState<Risk[]>([])
  const [negotiations, setNegotiations] = useState<Negotiation[]>([])
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [polling, setPolling] = useState(false)
  const [activeClause, setActiveClause] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('clauses')
  const [filter, setFilter] = useState<Filter>('all')

  const fetchData = async () => {
    const res = await fetch(`/api/contracts/${id}`)
    const data = await res.json()
    if (data.contract) {
      setContract(data.contract)
      setClauses(data.clauses || [])
      setRisks(data.riskAnalyses || [])
      setNegotiations(data.negotiations || [])
      setReport(data.report || null)
    }
    return data.contract?.status
  }

  useEffect(() => {
    fetchData().then(status => {
      setLoading(false)
      if (status === 'processing' || status === 'pending') {
        setPolling(true)
        const interval = setInterval(async () => {
          const s = await fetchData()
          if (s === 'complete' || s === 'failed') { clearInterval(interval); setPolling(false) }
        }, 5000)
        return () => clearInterval(interval)
      }
    })
  }, [id])

  const getRisk = (clauseId: string) => risks.find(r => r.clause_id === clauseId)
  const getNeg = (clauseId: string) => negotiations.find(n => n.clause_id === clauseId)

  const filtered = clauses.filter(c => {
    if (filter === 'all') return true
    return getRisk(c.id)?.severity === filter
  }).sort((a, b) => (getRisk(b.id)?.risk_score || 0) - (getRisk(a.id)?.risk_score || 0))

  const handleClauseClick = (clauseId: string) => {
    setActiveClause(activeClause === clauseId ? null : clauseId)
    // Switch to clauses tab if clicking from document view
    if (tab === 'document') setTab('clauses')
  }

  const TABS = [
    { id: 'clauses' as Tab, label: 'Clauses', icon: List, count: clauses.length },
    { id: 'document' as Tab, label: 'Document', icon: ScrollText },
    { id: 'dashboard' as Tab, label: 'Risk Dashboard', icon: BarChart2 },
    { id: 'scenario' as Tab, label: 'Scenario Sim', icon: MessageSquare },
  ]

  const FILTERS: Filter[] = ['all', 'high', 'medium', 'low', 'safe']

  if (loading) {
    return (
      <div style={{ paddingTop: 60, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 size={36} color="#6366f1" style={{ animation: 'spin 1s linear infinite', marginBottom: 16 }} />
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading analysis...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      </div>
    )
  }

  if (!contract) {
    return (
      <div style={{ paddingTop: 60, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <AlertTriangle size={36} color="#ef4444" style={{ marginBottom: 16 }} />
          <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Contract not found</p>
          <Link href="/dashboard"><button className="btn-secondary"><LayoutDashboard size={13} />Go to Dashboard</button></Link>
        </div>
      </div>
    )
  }

  const overallColor = RISK_COLOR[contract.overall_risk_level] || '#64748b'

  return (
    <div style={{ paddingTop: 60, minHeight: '100vh' }}>
      {/* Top bar */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(6,8,15,0.9)', backdropFilter: 'blur(12px)', padding: '12px 24px', position: 'sticky', top: 60, zIndex: 50 }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none' }}>
            <ArrowLeft size={13} /> Dashboard
          </Link>
          <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.1)' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <FileText size={14} color="#6366f1" />
              <span style={{ fontSize: 14, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{contract.name}</span>
              {contract.contract_type && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', padding: '2px 8px', borderRadius: 5, textTransform: 'capitalize', flexShrink: 0 }}>{contract.contract_type}</span>
              )}
              {polling && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#f59e0b', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', padding: '2px 10px', borderRadius: 999 }}>
                  <Loader2 size={9} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing...
                </span>
              )}
            </div>
            {contract.party_a && (
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{contract.party_a} · {contract.party_b}</div>
            )}
          </div>
          {contract.status === 'complete' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: overallColor, letterSpacing: '-0.04em' }}>{contract.overall_risk_score}<span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>/100</span></div>
              <span className={`risk-badge ${contract.overall_risk_level}`}>{contract.overall_risk_level?.toUpperCase()} RISK</span>
            </div>
          )}
          <button onClick={() => fetchData()} style={{ background: 'none', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Executive Summary */}
      {contract.executive_summary && (
        <div style={{ background: 'rgba(99,102,241,0.04)', borderBottom: '1px solid rgba(99,102,241,0.1)', padding: '12px 24px' }}>
          <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#a78bfa', letterSpacing: '0.05em', flexShrink: 0, paddingTop: 2 }}>AI SUMMARY</span>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{contract.executive_summary}</p>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
        {/* Left panel */}
        <div>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: 4 }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 9, fontSize: 12, fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s', border: 'none', background: tab === t.id ? 'rgba(99,102,241,0.15)' : 'transparent', color: tab === t.id ? '#a78bfa' : 'var(--text-muted)', flex: 1, justifyContent: 'center' }}>
                <t.icon size={12} />
                {t.label}
                {'count' in t && t.count !== undefined && <span style={{ fontSize: 10, background: 'rgba(255,255,255,0.07)', padding: '1px 5px', borderRadius: 4 }}>{t.count}</span>}
              </button>
            ))}
          </div>

          {/* Clauses Tab */}
          {tab === 'clauses' && (
            <motion.div key="clauses" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
                {FILTERS.map(f => (
                  <button key={f} onClick={() => setFilter(f)} style={{ fontSize: 11, fontWeight: 600, padding: '4px 12px', borderRadius: 999, cursor: 'pointer', transition: 'all 0.2s', border: filter === f ? 'none' : '1px solid rgba(255,255,255,0.08)', background: filter === f ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.03)', color: filter === f ? 'white' : 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {f === 'all' ? `All (${clauses.length})` : `${f} (${clauses.filter(c => getRisk(c.id)?.severity === f).length})`}
                  </button>
                ))}
              </div>
              {polling && clauses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 24px' }}>
                  <Loader2 size={32} color="#6366f1" style={{ animation: 'spin 1s linear infinite', marginBottom: 16 }} />
                  <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>AI agents are analyzing your contract...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 13 }}>No clauses found for this filter.</div>
              ) : (
                filtered.map((clause) => (
                  <ClauseCard
                    key={clause.id}
                    clause={clause}
                    risk={getRisk(clause.id)}
                    negotiation={getNeg(clause.id)}
                    isActive={activeClause === clause.id}
                    onClick={() => setActiveClause(activeClause === clause.id ? null : clause.id)}
                  />
                ))
              )}
            </motion.div>
          )}

          {/* Document Viewer Tab */}
          {tab === 'document' && (
            <motion.div key="document" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <DocumentViewer
                rawText={contract.raw_text || ''}
                clauses={clauses}
                risks={risks.map(r => ({ clause_id: r.clause_id, severity: r.severity, risk_score: r.risk_score }))}
                activeClauseId={activeClause}
                onClauseClick={handleClauseClick}
              />
            </motion.div>
          )}

          {/* Risk Dashboard Tab */}
          {tab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {report ? (
                <RiskDashboard report={report} overallScore={contract.overall_risk_score} riskLevel={contract.overall_risk_level} />
              ) : (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                  {polling
                    ? <><Loader2 size={24} color="#6366f1" style={{ animation: 'spin 1s linear infinite', marginBottom: 12 }} /><p style={{ fontSize: 13 }}>Generating risk report...</p></>
                    : <p style={{ fontSize: 13 }}>No report available yet.</p>
                  }
                </div>
              )}
            </motion.div>
          )}

          {/* Scenario Tab */}
          {tab === 'scenario' && (
            <motion.div key="scenario" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card" style={{ height: 620, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <ScenarioChat contractId={id} />
            </motion.div>
          )}
        </div>

        {/* Right sidebar — sticky Risk Dashboard */}
        <div style={{ position: 'sticky', top: 130, height: 'fit-content', maxHeight: 'calc(100vh - 150px)', overflowY: 'auto' }}>
          {report ? (
            <RiskDashboard report={report} overallScore={contract.overall_risk_score} riskLevel={contract.overall_risk_level} />
          ) : (
            <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
              {polling ? (
                <><Loader2 size={24} color="#6366f1" style={{ animation: 'spin 1s linear infinite', marginBottom: 12 }} /><p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Generating risk report...</p></>
              ) : (
                <>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(99,102,241,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    <BarChart2 size={20} color="#6366f1" />
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Risk dashboard will appear after analysis completes.</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
