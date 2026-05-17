'use client'
import Link from 'next/link'
import { motion, useAnimation } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import { Upload, ArrowRight, Scale, Shield, FileText, AlertTriangle, Eye, Brain, Zap, Lock, ChevronRight, LayoutDashboard } from 'lucide-react'

const CAPABILITIES = [
  { label: 'Clause Intelligence', desc: 'Semantic extraction and classification of all contractual provisions' },
  { label: 'Risk Detection', desc: 'Multi-layer analysis identifying exploitative and one-sided obligations' },
  { label: 'Liability Analysis', desc: 'Hidden financial exposure and indemnification risk quantification' },
  { label: 'Negotiation Guidance', desc: 'Clause-level counterproposals with safer rewrite suggestions' },
  { label: 'Privacy Compliance', desc: 'DPDP and GDPR alignment review for data handling provisions' },
  { label: 'Scenario Simulation', desc: '"What if" consequence modeling across breach, exit, and renewal events' },
]

const AGENTS = [
  { n: '01', label: 'Clause Extraction', icon: FileText, desc: 'Semantic boundary detection and clause typing across 12 legal categories' },
  { n: '02', label: 'Risk Reasoning', icon: AlertTriangle, desc: 'Severity scoring with confidence intervals and exploitability assessment' },
  { n: '03', label: 'Legal Interpretation', icon: Eye, desc: 'Plain-language translation of legal jargon into real-world consequence mapping' },
  { n: '04', label: 'Negotiation Engine', icon: Brain, desc: 'Counterproposal generation and missing protection identification' },
  { n: '05', label: 'Scenario Simulation', icon: Zap, desc: 'Probabilistic modeling of contract lifecycle events and outcomes' },
]

const METRICS = [
  { value: '12+', label: 'Clause Categories' },
  { value: '5', label: 'AI Agents' },
  { value: '6', label: 'Risk Dimensions' },
  { value: '<3m', label: 'Analysis Time' },
]

const PREVIEW_CLAUSES = [
  { type: 'NON-COMPETE', risk: 'HIGH', score: 87, text: 'Employee shall not engage in any competing business for 24 months within 500km radius...' },
  { type: 'IP OWNERSHIP', risk: 'HIGH', score: 81, text: 'All inventions, developments, and works created during employment, including personal time...' },
  { type: 'ARBITRATION', risk: 'MED', score: 54, text: 'All disputes shall be resolved through binding arbitration with Company-selected arbitrator...' },
  { type: 'TERMINATION', risk: 'LOW', score: 28, text: 'Either party may terminate with 30 days written notice. Company may terminate immediately...' },
]

const RISK_COLOR: Record<string, string> = { HIGH: '#f97316', MED: '#f59e0b', LOW: '#60a5fa', SAFE: '#4ade80' }
const RISK_BG: Record<string, string> = { HIGH: 'rgba(249,115,22,0.08)', MED: 'rgba(245,158,11,0.08)', LOW: 'rgba(96,165,250,0.06)', SAFE: 'rgba(74,222,128,0.06)' }

/* ── RISK WORD FLICKER ───────────────────────── */
function RiskWord() {
  const controls = useAnimation()
  useEffect(() => {
    let running = true
    async function cycle() {
      while (running) {
        await controls.start({ color: '#8b1a1a', textShadow: '0 0 24px rgba(139,26,26,0.5)', transition: { duration: 1.4, ease: 'easeInOut' } })
        await controls.start({ color: '#f0f0f0', textShadow: '0 0 0px transparent', transition: { duration: 1.4, ease: 'easeInOut' } })
        await new Promise(r => setTimeout(r, 1200))
      }
    }
    cycle()
    return () => { running = false }
  }, [controls])
  return <motion.span animate={controls} style={{ color: '#f0f0f0', display: 'inline' }}>Risk</motion.span>
}

/* unique color per agent when beam hits */
const AGENT_COLORS = [
  { border: 'rgba(200,200,200,0.55)', glow: 'rgba(200,200,200,0.07)', dot: '#e0e0e0', dotGlow: 'rgba(200,200,200,0.6)' },
  { border: 'rgba(249,115,22,0.6)',  glow: 'rgba(249,115,22,0.06)',  dot: '#f97316', dotGlow: 'rgba(249,115,22,0.7)' },
  { border: 'rgba(96,165,250,0.6)',  glow: 'rgba(96,165,250,0.06)',  dot: '#60a5fa', dotGlow: 'rgba(96,165,250,0.7)' },
  { border: 'rgba(245,158,11,0.6)',  glow: 'rgba(245,158,11,0.06)',  dot: '#f59e0b', dotGlow: 'rgba(245,158,11,0.7)' },
  { border: 'rgba(74,222,128,0.6)',  glow: 'rgba(74,222,128,0.06)',  dot: '#4ade80', dotGlow: 'rgba(74,222,128,0.7)' },
]

/* ── PIPELINE ANIMATION ──────────────────────── */
function AnimatedPipeline() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [beamPos, setBeamPos] = useState(0)

  useEffect(() => {
    const total = AGENTS.length
    let idx = 0
    const interval = setInterval(() => {
      idx = (idx + 1) % total
      setActiveIdx(idx)
      setBeamPos((idx / (total - 1)) * 100)
    }, 1100)
    return () => clearInterval(interval)
  }, [])

  return (
    <div style={{ position: 'relative' }}>
      {/* Track line + moving beam */}
      <div style={{ position: 'absolute', top: 36, left: '10%', right: '10%', height: 1, background: 'var(--border-subtle)', zIndex: 0 }}>
        <motion.div
          animate={{ left: `${beamPos}%` }}
          transition={{ duration: 0.85, ease: 'easeInOut' }}
          style={{
            position: 'absolute', top: -4, width: 8, height: 8, borderRadius: '50%',
            background: AGENT_COLORS[activeIdx].dot,
            transform: 'translateX(-50%) translateY(-1px)',
            boxShadow: `0 0 6px ${AGENT_COLORS[activeIdx].dotGlow}`,
            transition: 'background 0.4s, box-shadow 0.4s',
          }}
        />
      </div>

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10, position: 'relative', zIndex: 1 }}>
        {AGENTS.map((a, i) => {
          const isActive = i === activeIdx
          const ac = AGENT_COLORS[i]
          return (
            <motion.div key={a.n}
              animate={{
                borderColor: isActive ? ac.border : 'rgba(255,255,255,0.05)',
                background:  isActive ? ac.glow   : 'transparent',
                boxShadow:   isActive ? `inset 0 0 24px ${ac.glow}` : 'none',
              }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              style={{
                padding: '28px 24px',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-faint)' }}>{a.n}</span>
                <motion.div animate={{ opacity: isActive ? 1 : 0.35 }} transition={{ duration: 0.35 }}>
                  <a.icon size={13} color={isActive ? ac.dot : 'var(--silver-dim)'} strokeWidth={1.8} />
                </motion.div>
                <motion.div
                  animate={{
                    background:  isActive ? ac.dot     : 'var(--surface-3)',
                    boxShadow:   isActive ? `0 0 10px ${ac.dotGlow}` : 'none',
                  }}
                  transition={{ duration: 0.35 }}
                  style={{ width: 7, height: 7, borderRadius: '50%', marginLeft: 'auto' }}
                />
              </div>
              <motion.div
                animate={{ color: isActive ? 'var(--white)' : 'var(--text-secondary)' }}
                transition={{ duration: 0.35 }}
                style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, letterSpacing: '-0.01em' }}
              >{a.label}</motion.div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.65 }}>{a.desc}</p>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/* ── LIVE PREVIEW PANEL ──────────────────────── */
function LivePreviewPanel() {
  const [activeCl, setActiveCl] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setActiveCl(p => (p + 1) % PREVIEW_CLAUSES.length), 2200)
    return () => clearInterval(t)
  }, [])
  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%)', width: 360, height: 360, background: 'radial-gradient(circle, rgba(139,26,26,0.06) 0%, transparent 70%)', pointerEvents: 'none', borderRadius: '50%' }} />

      {/* Header stats card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 20px', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={13} color="var(--silver)" strokeWidth={1.8} />
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Employment_Agreement_2024.pdf</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
              style={{ width: 6, height: 6, borderRadius: '50%', background: '#f97316' }} />
            <span style={{ fontSize: 10, color: '#f97316', fontWeight: 600, letterSpacing: '0.08em' }}>HIGH RISK</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          {[{ l: 'Risk Score', v: '76/100', c: '#f97316' }, { l: 'Clauses', v: '18', c: 'var(--white)' }, { l: 'Flagged', v: '11', c: '#f59e0b' }].map(m => (
            <div key={m.l} style={{ flex: 1, background: 'var(--surface-2)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: m.c, letterSpacing: '-0.03em' }}>{m.v}</div>
              <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', marginTop: 2 }}>{m.l.toUpperCase()}</div>
            </div>
          ))}
        </div>
        <div style={{ height: 1, background: 'var(--border-subtle)', marginBottom: 12 }} />
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.06em', fontWeight: 600 }}>RISK DISTRIBUTION</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[{ l: 'High', v: 4, c: '#f97316' }, { l: 'Med', v: 7, c: '#f59e0b' }, { l: 'Low', v: 3, c: '#60a5fa' }, { l: 'Safe', v: 4, c: '#4ade80' }].map(b => (
            <div key={b.l} style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: b.c }}>{b.v}</div>
              <div style={{ height: 2, borderRadius: 99, background: 'var(--surface-3)', marginTop: 4, overflow: 'hidden' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${(b.v / 18) * 100}%` }} transition={{ delay: 0.8, duration: 1, ease: 'easeOut' }}
                  style={{ height: '100%', background: b.c, opacity: 0.7 }} />
              </div>
              <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 3 }}>{b.l}</div>
            </div>
          ))}
        </div>
      </motion.div>


      {/* Clause list — active clause highlighted, no shimmer */}
      <div style={{ position: 'relative' }}>
        {PREVIEW_CLAUSES.map((c, i) => {
          const isAct = i === activeCl
          const col = RISK_COLOR[c.risk]
          return (
            <motion.div key={i}
              initial={{ opacity: 0, x: 16 }}
              animate={{
                opacity: isAct ? 1 : 0.5,
                x: 0,
                borderColor: isAct ? col : 'var(--border)',
                background: isAct ? RISK_BG[c.risk] : 'var(--surface)',
              }}
              transition={{ delay: i * 0.08, duration: 0.3, ease: 'easeInOut' }}
              style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', marginBottom: 7, display: 'flex', gap: 12 }}
            >
              <div style={{ flexShrink: 0, width: 3, alignSelf: 'stretch', background: col, borderRadius: 2, opacity: isAct ? 0.9 : 0.4 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color: col, background: RISK_BG[c.risk], padding: '1px 6px', borderRadius: 3 }}>{c.type}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: col }}>{c.score}<span style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 400 }}>/100</span></span>
                </div>
                <p style={{ fontSize: 10.5, color: isAct ? 'var(--text-secondary)' : 'var(--text-muted)', lineHeight: 1.5, fontFamily: 'JetBrains Mono, monospace', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', transition: 'color 0.3s' }}>{c.text}</p>
              </div>
            </motion.div>
          )
        })}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
        style={{ background: 'var(--surface-2)', border: '1px solid rgba(249,115,22,0.15)', borderRadius: 10, padding: '12px 16px' }}>
        <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color: '#f97316', marginBottom: 6 }}>⚠ AI INSIGHT — CRITICAL</div>
        <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.6 }}>The non-compete clause covers a 500km radius for 24 months — 3× the industry standard. This could prevent you from working in your field across multiple states.</p>
        <div style={{ marginTop: 8, fontSize: 10, color: 'var(--text-muted)' }}>→ Recommend: negotiate to 6 months, 50km, same industry only</div>
      </motion.div>
    </div>
  )
}

/* ── MAIN PAGE ───────────────────────────────── */
export default function LandingPage() {
  return (
    <div style={{ paddingTop: 56 }}>

      {/* ── HERO ── */}
      <section className="grid-bg" style={{
        minHeight: '96vh', display: 'flex', alignItems: 'center',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'radial-gradient(ellipse 80% 60% at 60% 50%, rgba(30,0,0,0.18) 0%, transparent 70%)',
      }}>
        <div style={{ maxWidth: 1440, margin: '0 auto', padding: '80px 56px', display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: 80, alignItems: 'center', width: '100%' }}>
          <div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 36, border: '1px solid var(--border)', borderRadius: 4, padding: '4px 12px' }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--silver)' }} />
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.14em', color: 'var(--silver)', textTransform: 'uppercase' }}>Enterprise Legal Intelligence</span>
              </div>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              style={{ fontSize: 'clamp(44px, 5vw, 72px)', fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 0.97, color: 'var(--white)', marginBottom: 10 }}>
              AI-Powered<br /><RiskWord />{' '}Intelligence.
            </motion.h1>

            <motion.div initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: 0.22, duration: 0.6 }} style={{ originX: 0 }}>
              <div style={{ width: 56, height: 1, background: 'var(--border-active)', margin: '28px 0' }} />
            </motion.div>

            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
              style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.8, maxWidth: 440, marginBottom: 40 }}>
              Upload any legal contract. Our five-agent AI pipeline identifies exploitative clauses, quantifies risk, and delivers precise negotiation intelligence — before you sign.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }} style={{ display: 'flex', gap: 10 }}>
              <Link href="/upload">
                <motion.button whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }} transition={{ duration: 0.18 }}
                  className="btn btn-white" style={{ padding: '12px 24px', fontSize: 13 }}>
                  <Upload size={13} strokeWidth={2} /> Analyze Contract <ArrowRight size={13} />
                </motion.button>
              </Link>
              <Link href="/dashboard">
                <motion.button whileHover={{ borderColor: 'var(--border-active)', y: -1 }} transition={{ duration: 0.18 }}
                  className="btn btn-outline" style={{ padding: '12px 24px', fontSize: 13 }}>
                  <LayoutDashboard size={13} strokeWidth={1.8} /> View Dashboard
                </motion.button>
              </Link>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }} style={{ marginTop: 56, display: 'flex', gap: 40 }}>
              {METRICS.map(m => (
                <div key={m.label}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--white)', letterSpacing: '-0.04em' }}>{m.value}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.07em', marginTop: 4 }}>{m.label.toUpperCase()}</div>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.18, duration: 0.7 }}>
            <LivePreviewPanel />
          </motion.div>
        </div>
      </section>

      {/* ── CAPABILITIES ── */}
      <section style={{ borderBottom: '1px solid var(--border-subtle)', padding: '88px 56px' }}>
        <div style={{ maxWidth: 1440, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 80 }}>
            <div>
              <div className="text-label" style={{ marginBottom: 16 }}>Capabilities</div>
              <h2 style={{ fontSize: 30, fontWeight: 600, color: 'var(--white)', lineHeight: 1.15, letterSpacing: '-0.03em', marginBottom: 16 }}>Legal intelligence across every dimension.</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7 }}>Purpose-built agents trained on Indian and international contract law.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
              {CAPABILITIES.map((c, i) => (
                <motion.div key={c.label} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                  whileHover={{ background: 'rgba(255,255,255,0.02)' }}
                  style={{ padding: '24px 28px', borderTop: '1px solid var(--border-subtle)', borderLeft: i % 2 === 1 ? '1px solid var(--border-subtle)' : 'none', cursor: 'default', transition: 'background 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <ChevronRight size={12} color="var(--silver-dim)" />
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{c.label}</span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.65 }}>{c.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── PIPELINE ── */}
      <section style={{ borderBottom: '1px solid var(--border-subtle)', padding: '88px 56px' }}>
        <div style={{ maxWidth: 1440, margin: '0 auto' }}>
          <div style={{ marginBottom: 56, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              <div className="text-label" style={{ marginBottom: 12 }}>Multi-Agent Pipeline</div>
              <h2 style={{ fontSize: 30, fontWeight: 600, color: 'var(--white)', letterSpacing: '-0.03em' }}>Five specialized AI agents.</h2>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 340, lineHeight: 1.65, textAlign: 'right' }}>Each agent runs sequentially, with outputs feeding the next — producing layered, contextual legal intelligence.</p>
          </div>
          <AnimatedPipeline />
        </div>
      </section>

      {/* ── TRUST ── */}
      <section style={{ borderBottom: '1px solid var(--border-subtle)', padding: '72px 56px' }}>
        <div style={{ maxWidth: 1440, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0 }}>
          {[
            { icon: Shield, title: 'Data Sovereignty', desc: 'Contracts processed server-side. No third-party sharing. Stored encrypted on Supabase.' },
            { icon: Lock, title: 'Enterprise Security', desc: 'Row-level security on all data. Session-isolated analysis. No cross-contamination.' },
            { icon: Scale, title: 'Indian Law Focus', desc: 'Aligned to Indian Contract Act, DPDP, IT Act, and standard employment frameworks.' },
          ].map((item, i) => (
            <motion.div key={item.title} whileHover={{ background: 'rgba(255,255,255,0.015)' }}
              style={{ padding: '36px 40px', borderLeft: i > 0 ? '1px solid var(--border-subtle)' : 'none', display: 'flex', gap: 16, cursor: 'default', transition: 'background 0.2s' }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <item.icon size={14} color="var(--silver)" strokeWidth={1.8} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{item.title}</div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.65 }}>{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '110px 56px' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
          <div className="text-label" style={{ marginBottom: 20 }}>Get Started</div>
          <h2 style={{ fontSize: 'clamp(30px, 4vw, 48px)', fontWeight: 700, color: 'var(--white)', letterSpacing: '-0.04em', lineHeight: 1.08, marginBottom: 18 }}>
            Know what you&apos;re signing<br />before you sign it.
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 44, lineHeight: 1.75 }}>Upload your contract and receive a full AI risk analysis in minutes. No legal background required.</p>
          <Link href="/upload">
            <motion.button whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }} transition={{ duration: 0.18 }}
              className="btn btn-white" style={{ padding: '14px 30px', fontSize: 14 }}>
              <Upload size={14} strokeWidth={2} /> Analyze a Contract <ArrowRight size={14} />
            </motion.button>
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border-subtle)', padding: '28px 56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1440, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Scale size={12} color="var(--text-muted)" strokeWidth={1.8} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>BhaaratLLB</span>
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>AI Legal Intelligence · Not a substitute for professional legal counsel</span>
      </footer>
    </div>
  )
}
