'use client'
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2, MessageSquare, ArrowRight } from 'lucide-react'

type SimResult = { scenario: string; consequence: string; likelihood: string; recommendations: string[] }
type Msg = { role: 'user' | 'ai'; content: string | SimResult; ts: Date }

const LIKELIHOOD_COLOR: Record<string, string> = {
  'very likely': '#f97316', 'likely': '#f59e0b', 'possible': '#60a5fa', 'unlikely': '#4ade80'
}

const SUGGESTED = [
  'What happens if I resign before the notice period?',
  'Can the company claim ownership of my side projects?',
  'What if they auto-renew the agreement without notice?',
  'Can I consult for competitors during gardening leave?',
  'What are my options if they breach this contract?',
]

export function ScenarioChat({ contractId }: { contractId: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs])

  const send = async (q: string) => {
    if (!q.trim() || loading) return
    const question = q.trim()
    setInput('')
    setMsgs(p => [...p, { role: 'user', content: question, ts: new Date() }])
    setLoading(true)
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId, question }),
      })
      const data = await res.json()
      if (data.simulation) {
        setMsgs(p => [...p, { role: 'ai', content: data.simulation, ts: new Date() }])
      } else throw new Error(data.error || 'Failed')
    } catch {
      setMsgs(p => [...p, {
        role: 'ai',
        content: { scenario: question, consequence: 'Unable to simulate this scenario. Please try again.', likelihood: 'possible', recommendations: [] },
        ts: new Date()
      }])
    }
    setLoading(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <MessageSquare size={13} color="var(--silver-dim)" strokeWidth={1.8} />
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Scenario Simulator</span>
        <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--text-muted)' }}>Ask "what if" questions</span>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
        {msgs.length === 0 && (
          <div>
            <div style={{ padding: '16px 0 20px', textAlign: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                <MessageSquare size={15} color="var(--silver-dim)" strokeWidth={1.8} />
              </div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Simulate contract scenarios</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Ask what would happen in specific situations</p>
            </div>
            <div>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', color: 'var(--text-muted)', marginBottom: 8 }}>SUGGESTED</div>
              {SUGGESTED.map((s, i) => (
                <button key={i} onClick={() => send(s)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', textAlign: 'left', padding: '9px 12px', marginBottom: 5, background: 'var(--surface-2)', border: '1px solid var(--border-subtle)', borderRadius: 7, cursor: 'pointer', transition: 'all 0.15s', fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4 }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-active)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-subtle)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)' }}
                >
                  <ArrowRight size={10} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {msgs.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 12 }}>
              {msg.role === 'user' ? (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ maxWidth: '82%', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '10px 10px 3px 10px', padding: '9px 13px', fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.55 }}>
                    {msg.content as string}
                  </div>
                </div>
              ) : (
                <div style={{ maxWidth: '95%' }}>
                  {typeof msg.content !== 'string' && (
                    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9, padding: '13px 15px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 9 }}>
                        <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-muted)' }}>SCENARIO ANALYSIS</span>
                        {msg.content.likelihood && (
                          <span style={{ marginLeft: 'auto', fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', color: LIKELIHOOD_COLOR[msg.content.likelihood] || 'var(--text-muted)', background: 'var(--surface-3)', border: '1px solid var(--border-subtle)', padding: '1px 6px', borderRadius: 3 }}>
                            {msg.content.likelihood.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.65, marginBottom: 10 }}>{(msg.content as SimResult).consequence}</p>
                      {(msg.content as SimResult).recommendations?.length > 0 && (
                        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 9 }}>
                          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 7 }}>RECOMMENDATIONS</div>
                          {(msg.content as SimResult).recommendations.map((r, j) => (
                            <div key={j} style={{ display: 'flex', gap: 6, marginBottom: 5 }}>
                              <span style={{ color: 'var(--silver-dim)', fontSize: 10, flexShrink: 0 }}>›</span>
                              <span style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{r}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '6px 0' }}>
            <Loader2 size={12} color="var(--text-muted)" style={{ animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Simulating scenario...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '11px 14px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: 8 }}>
        <input
          className="input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(input)}
          placeholder="What if I miss the payment deadline?"
          disabled={loading}
          style={{ flex: 1, height: 36, fontSize: 12 }}
        />
        <button onClick={() => send(input)} disabled={!input.trim() || loading}
          style={{ width: 36, height: 36, borderRadius: 7, background: input.trim() && !loading ? 'var(--white)' : 'var(--surface-3)', border: 'none', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
          <Send size={13} color={input.trim() && !loading ? '#07080a' : 'var(--text-muted)'} />
        </button>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
