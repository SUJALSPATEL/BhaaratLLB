'use client'
import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, AlertCircle, CheckCircle, Loader2, ArrowRight } from 'lucide-react'

const STEPS = [
  { label: 'Parsing Document', desc: 'Extracting raw text from file' },
  { label: 'Clause Extraction', desc: 'Agent 1 · Identifying clause boundaries' },
  { label: 'Risk Analysis', desc: 'Agent 2 · Scoring severity and confidence' },
  { label: 'Impact Modeling', desc: 'Agent 3 · Translating to plain language' },
  { label: 'Negotiation Engine', desc: 'Agent 4 · Generating counterproposals' },
]

export default function UploadPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle')
  const [currentStep, setCurrentStep] = useState(-1)
  const [error, setError] = useState('')

  const accept = (f: File) => {
    const ext = f.name.split('.').pop()?.toLowerCase()
    if (!['pdf', 'docx', 'txt'].includes(ext || '')) {
      setError('Unsupported file type. Please upload PDF, DOCX, or TXT.')
      return
    }
    setError('')
    setFile(f)
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) accept(f)
  }, [])

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)

  const simulate = async (contractId: string) => {
    for (let i = 0; i < STEPS.length; i++) {
      setCurrentStep(i)
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400))
    }
    setStatus('done')
    setTimeout(() => router.push(`/analyze/${contractId}`), 800)
  }

  const handleSubmit = async () => {
    if (!file) return
    setStatus('uploading')
    setCurrentStep(0)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok || !data.contractId) throw new Error(data.error || 'Upload failed')
      await simulate(data.contractId)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
      setStatus('error')
      setCurrentStep(-1)
    }
  }

  const reset = () => { setFile(null); setStatus('idle'); setCurrentStep(-1); setError('') }
  const isProcessing = status === 'uploading'

  return (
    <div style={{ paddingTop: 56, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Top header */}
      <div style={{ borderBottom: '1px solid var(--border-subtle)', padding: '28px', maxWidth: 1280, width: '100%', margin: '0 auto' }}>
        <div className="text-label" style={{ marginBottom: 8 }}>Contract Analysis</div>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--white)' }}>
          Upload Contract Document
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
          PDF, DOCX, or TXT · Our 5-agent AI pipeline will analyze it for risk in minutes
        </p>
      </div>

      <div style={{ flex: 1, maxWidth: 1280, width: '100%', margin: '0 auto', padding: '40px 28px', display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' }}>

        {/* Left — upload zone */}
        <div>
          <AnimatePresence mode="wait">
            {!isProcessing && status !== 'done' ? (
              <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {/* Drop zone */}
                <div
                  onClick={() => !file && inputRef.current?.click()}
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  style={{
                    border: `1px dashed ${dragging ? 'var(--border-active)' : file ? 'var(--border)' : 'var(--border)'}`,
                    borderRadius: 12,
                    background: dragging ? 'var(--surface-2)' : 'var(--surface)',
                    padding: '60px 40px',
                    textAlign: 'center',
                    cursor: file ? 'default' : 'pointer',
                    transition: 'all 0.18s',
                    marginBottom: 16,
                  }}
                >
                  <input ref={inputRef} type="file" accept=".pdf,.docx,.txt" style={{ display: 'none' }}
                    onChange={e => e.target.files?.[0] && accept(e.target.files[0])} />

                  {file ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center' }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FileText size={16} color="var(--silver)" strokeWidth={1.8} />
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{file.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{(file.size / 1024).toFixed(1)} KB · {file.name.split('.').pop()?.toUpperCase()}</div>
                      </div>
                      <button onClick={e => { e.stopPropagation(); reset() }} style={{ marginLeft: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                        <Upload size={18} color="var(--silver-dim)" strokeWidth={1.8} />
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Drop contract here</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>or click to browse files</div>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                        {['PDF', 'DOCX', 'TXT'].map(t => (
                          <span key={t} style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-muted)', background: 'var(--surface-3)', border: '1px solid var(--border)', padding: '3px 8px', borderRadius: 4 }}>{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'rgba(185,28,28,0.06)', border: '1px solid rgba(185,28,28,0.18)', borderRadius: 8, marginBottom: 16 }}>
                    <AlertCircle size={13} color="#f87171" />
                    <span style={{ fontSize: 12, color: '#f87171' }}>{error}</span>
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={!file}
                  className="btn btn-white"
                  style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 13, opacity: file ? 1 : 0.35 }}
                >
                  <Upload size={13} strokeWidth={2} />
                  Begin AI Analysis
                  <ArrowRight size={13} />
                </button>
              </motion.div>
            ) : (
              <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '32px' }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                  {status === 'done'
                    ? <CheckCircle size={18} color="#4ade80" strokeWidth={1.8} />
                    : <Loader2 size={18} color="var(--silver)" strokeWidth={1.8} style={{ animation: 'spin 1s linear infinite' }} />
                  }
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {status === 'done' ? 'Analysis complete — redirecting' : 'Analyzing contract...'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{file?.name}</div>
                  </div>
                </div>

                <div>
                  {STEPS.map((step, i) => {
                    const done = i < currentStep
                    const active = i === currentStep
                    const pending = i > currentStep
                    return (
                      <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 20, alignItems: 'flex-start' }}>
                        {/* Step indicator */}
                        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                          <div style={{
                            width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: done ? 'var(--surface-2)' : active ? 'var(--white)' : 'var(--surface-3)',
                            border: done ? '1px solid var(--border)' : active ? 'none' : '1px solid var(--border-subtle)',
                            transition: 'all 0.3s',
                          }}>
                            {done
                              ? <CheckCircle size={12} color="#4ade80" strokeWidth={2.5} />
                              : active
                                ? <Loader2 size={11} color="#07080a" strokeWidth={2.5} style={{ animation: 'spin 1s linear infinite' }} />
                                : <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-faint)' }}>{i + 1}</span>
                            }
                          </div>
                          {i < STEPS.length - 1 && (
                            <div style={{ width: 1, height: 20, background: done ? 'var(--border)' : 'var(--border-subtle)', transition: 'background 0.3s' }} />
                          )}
                        </div>
                        <div style={{ paddingTop: 3 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: pending ? 'var(--text-muted)' : 'var(--text-primary)', transition: 'color 0.2s' }}>{step.label}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{step.desc}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right — info panel */}
        <div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '20px', marginBottom: 12 }}>
            <div className="text-label" style={{ marginBottom: 14 }}>What gets analyzed</div>
            {[
              ['Clause Boundaries', 'Automatic segmentation into 12 legal categories'],
              ['Risk Severity', 'Per-clause scoring with confidence intervals'],
              ['Real-world Impact', 'Plain language consequence mapping'],
              ['Negotiation Points', 'Counterproposals and safer rewrites'],
              ['Scenario Simulation', '"What if" consequence modeling'],
            ].map(([label, desc]) => (
              <div key={label} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--silver-dim)', marginTop: 6, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)', borderRadius: 10, padding: '16px 20px' }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 8 }}>LEGAL DISCLAIMER</div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.65 }}>
              BhaaratLLB provides AI-assisted contract analysis for informational purposes only. This does not constitute legal advice. Consult a qualified legal professional before acting on any analysis.
            </p>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
