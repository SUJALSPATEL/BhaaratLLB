'use client'
import { RadialBarChart, RadialBar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'

type Report = {
  financial_risk_score: number; privacy_risk_score: number; employment_risk_score: number
  ip_risk_score: number; compliance_risk_score: number
  high_risk_clauses: number; medium_risk_clauses: number; low_risk_clauses: number; safe_clauses: number
  key_findings: string[]; immediate_actions: string[]
}

const SEV_COLOR: Record<string, string> = { high: '#f97316', medium: '#f59e0b', low: '#60a5fa', safe: '#4ade80' }

function MiniBar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.02em' }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 700, color, fontVariantNumeric: 'tabular-nums' }}>{score}</span>
      </div>
      <div style={{ height: 2, borderRadius: 99, background: 'var(--surface-3)', overflow: 'hidden' }}>
        <div style={{ width: `${score}%`, height: '100%', background: color, borderRadius: 99, opacity: 0.75 }} />
      </div>
    </div>
  )
}

export function RiskDashboard({ report, overallScore, riskLevel }: {
  report: Report; overallScore: number; riskLevel: string
}) {
  const color = SEV_COLOR[riskLevel] || '#6a6a6a'
  const total = report.high_risk_clauses + report.medium_risk_clauses + report.low_risk_clauses + report.safe_clauses

  const pieData = [
    { name: 'High', value: report.high_risk_clauses, fill: '#f97316' },
    { name: 'Medium', value: report.medium_risk_clauses, fill: '#f59e0b' },
    { name: 'Low', value: report.low_risk_clauses, fill: '#60a5fa' },
    { name: 'Safe', value: report.safe_clauses, fill: '#4ade80' },
  ].filter(d => d.value > 0)

  return (
    <div>
      {/* Score card */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '20px', marginBottom: 8 }}>
        <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', color: 'var(--text-muted)', marginBottom: 16 }}>OVERALL RISK SCORE</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ position: 'relative', width: 80, height: 80, flexShrink: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius={28} outerRadius={38}
                data={[{ value: overallScore, fill: color }]} startAngle={180} endAngle={-180}>
                <RadialBar dataKey="value" cornerRadius={4} background={{ fill: 'var(--surface-3)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 700, color, letterSpacing: '-0.04em', lineHeight: 1 }}>{overallScore}</div>
              <div style={{ fontSize: 8, color: 'var(--text-muted)' }}>/100</div>
            </div>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{riskLevel?.toUpperCase()} RISK</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{total} clauses analyzed</div>
            <div style={{ marginTop: 8, fontSize: 10, color: 'var(--text-muted)' }}>
              {report.high_risk_clauses > 0 && <span style={{ color: '#f97316' }}>{report.high_risk_clauses} critical · </span>}
              {report.medium_risk_clauses > 0 && <span style={{ color: '#f59e0b' }}>{report.medium_risk_clauses} medium</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Clause breakdown */}
      {total > 0 && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 20px', marginBottom: 8 }}>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', color: 'var(--text-muted)', marginBottom: 14 }}>CLAUSE DISTRIBUTION</div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 70, height: 70, flexShrink: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={20} outerRadius={33} dataKey="value" strokeWidth={0}>
                    {pieData.map((e, i) => <Cell key={i} fill={e.fill} opacity={0.8} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1 }}>
              {[
                { label: 'High Risk', count: report.high_risk_clauses, color: '#f97316' },
                { label: 'Medium', count: report.medium_risk_clauses, color: '#f59e0b' },
                { label: 'Low Risk', count: report.low_risk_clauses, color: '#60a5fa' },
                { label: 'Safe', count: report.safe_clauses, color: '#4ade80' },
              ].map(({ label, count, color: c }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 6, height: 6, borderRadius: 1, background: c, opacity: 0.8 }} />
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{label}</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: c }}>{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Category bars */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 20px', marginBottom: 8 }}>
        <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', color: 'var(--text-muted)', marginBottom: 14 }}>RISK BY CATEGORY</div>
        <MiniBar label="Financial Exposure" score={report.financial_risk_score} color="#f97316" />
        <MiniBar label="Privacy & Data" score={report.privacy_risk_score} color="#a78bfa" />
        <MiniBar label="Employment Terms" score={report.employment_risk_score} color="#f59e0b" />
        <MiniBar label="IP Ownership" score={report.ip_risk_score} color="#60a5fa" />
        <MiniBar label="Regulatory Compliance" score={report.compliance_risk_score} color="#4ade80" />
      </div>

      {/* Key findings */}
      {report.key_findings?.length > 0 && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 20px', marginBottom: 8 }}>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', color: 'var(--text-muted)', marginBottom: 12 }}>KEY FINDINGS</div>
          {report.key_findings.map((f, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 7 }}>
              <span style={{ color: 'var(--text-faint)', fontSize: 10, flexShrink: 0, marginTop: 2 }}>—</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f}</span>
            </div>
          ))}
        </div>
      )}

      {/* Immediate actions */}
      {report.immediate_actions?.length > 0 && (
        <div style={{ background: 'rgba(249,115,22,0.04)', border: '1px solid rgba(249,115,22,0.14)', borderRadius: 10, padding: '16px 20px' }}>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', color: '#f97316', marginBottom: 12 }}>REQUIRED ACTIONS</div>
          {report.immediate_actions.map((a, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <span style={{ color: '#f97316', fontSize: 10, flexShrink: 0 }}>!</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{a}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
