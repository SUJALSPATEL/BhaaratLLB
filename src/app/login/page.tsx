'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Scale, Mail, ArrowRight, Loader2, ShieldCheck, RotateCcw } from 'lucide-react'

type Step = 'email' | 'otp'

export default function LoginPage() {
  const [step, setStep]       = useState<Step>('email')
  const [email, setEmail]     = useState('')
  const [otp, setOtp]         = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [resending, setResending] = useState(false)
  const router = useRouter()

  /* ── Step 1: Send OTP ── */
  async function handleSendOTP(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const trimmed = email.trim().toLowerCase()
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) {
      setError('Please enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      })
      const data = await res.json() as { success?: boolean; error?: string }
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to send OTP. Try again.')
      } else {
        setStep('otp')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  /* ── Step 2: Verify OTP & Sign In ── */
  async function handleVerifyOTP(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (otp.trim().length !== 6) {
      setError('Enter the 6-digit code sent to your email.')
      return
    }
    setLoading(true)
    const res = await signIn('credentials', {
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
      redirect: false,
    })
    setLoading(false)
    if (res?.ok) {
      router.push('/dashboard')
    } else {
      setError('Invalid or expired code. Please try again.')
      setOtp('')
    }
  }

  /* ── Resend OTP ── */
  async function handleResend() {
    setResending(true)
    setError('')
    setOtp('')
    await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    })
    setResending(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 56,
      background: 'var(--black)',
    }}>
      <div style={{ width: '100%', maxWidth: 400, padding: '0 24px', textAlign: 'center' }}>

        {/* Logo */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 36, height: 36, background: 'var(--white)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale size={18} color="#07080a" strokeWidth={2.2} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--white)', letterSpacing: '-0.02em' }}>Bhaarat</span>
              <span style={{ fontSize: 20, fontWeight: 400, color: 'var(--text-secondary)' }}>LLB</span>
            </div>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--white)', marginBottom: 8 }}>
            {step === 'email' ? 'Secure Sign In' : 'Verify Your Email'}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65 }}>
            {step === 'email'
              ? 'Enter your email to receive a one-time verification code.'
              : <>A 6-digit code was sent to<br /><strong style={{ color: 'var(--text-primary)' }}>{email}</strong></>
            }
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          padding: '32px 28px',
        }}>
          {/* Step indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, justifyContent: 'center' }}>
            {['Email', 'Verification'].map((label, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: (step === 'email' ? i === 0 : true) ? 'var(--white)' : 'var(--surface-3)',
                  fontSize: 10, fontWeight: 700,
                  color: (step === 'email' ? i === 0 : true) ? '#07080a' : 'var(--text-muted)',
                }}>
                  {i + 1}
                </div>
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: (step === 'email' ? i === 0 : i === 1) ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  {label.toUpperCase()}
                </span>
                {i === 0 && <div style={{ width: 24, height: 1, background: 'var(--border)' }} />}
              </div>
            ))}
          </div>

          {/* ── EMAIL STEP ── */}
          {step === 'email' && (
            <form onSubmit={handleSendOTP} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ position: 'relative' }}>
                <Mail size={14} color="var(--text-muted)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError('') }}
                  autoFocus
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 38px',
                    borderRadius: 9,
                    background: 'var(--surface-2)',
                    border: `1px solid ${error ? 'rgba(248,113,113,0.4)' : 'var(--border)'}`,
                    color: 'var(--text-primary)',
                    fontSize: 13,
                    outline: 'none',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)')}
                  onBlur={e => (e.currentTarget.style.borderColor = error ? 'rgba(248,113,113,0.4)' : 'var(--border)')}
                />
              </div>
              {error && <div style={{ fontSize: 11, color: '#f87171', textAlign: 'left', padding: '0 2px' }}>{error}</div>}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  padding: '13px 20px', borderRadius: 9,
                  background: loading ? 'rgba(255,255,255,0.7)' : 'var(--white)', border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: 13, fontWeight: 600, color: '#07080a',
                }}
              >
                {loading ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <ArrowRight size={14} />}
                {loading ? 'Sending code...' : 'Send Verification Code'}
              </button>
            </form>
          )}

          {/* ── OTP STEP ── */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOTP} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ position: 'relative' }}>
                <ShieldCheck size={14} color="var(--text-muted)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={e => { setOtp(e.target.value.replace(/\D/g, '')); setError('') }}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '14px 14px 14px 38px',
                    borderRadius: 9,
                    background: 'var(--surface-2)',
                    border: `1px solid ${error ? 'rgba(248,113,113,0.4)' : 'var(--border)'}`,
                    color: 'var(--text-primary)',
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: '0.25em',
                    outline: 'none',
                    fontFamily: 'JetBrains Mono, monospace',
                    boxSizing: 'border-box',
                    textAlign: 'center',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)')}
                  onBlur={e => (e.currentTarget.style.borderColor = error ? 'rgba(248,113,113,0.4)' : 'var(--border)')}
                />
              </div>
              {error && <div style={{ fontSize: 11, color: '#f87171', textAlign: 'left', padding: '0 2px' }}>{error}</div>}
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  padding: '13px 20px', borderRadius: 9,
                  background: (loading || otp.length !== 6) ? 'rgba(255,255,255,0.5)' : 'var(--white)', border: 'none',
                  cursor: (loading || otp.length !== 6) ? 'not-allowed' : 'pointer',
                  fontSize: 13, fontWeight: 600, color: '#07080a',
                }}
              >
                {loading ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <ShieldCheck size={14} />}
                {loading ? 'Verifying...' : 'Verify & Sign In'}
              </button>

              {/* Actions row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                <button
                  type="button"
                  onClick={() => { setStep('email'); setError(''); setOtp('') }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  ← Change email
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  style={{ background: 'none', border: 'none', cursor: resending ? 'not-allowed' : 'pointer', fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  {resending ? <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} /> : <RotateCcw size={10} />}
                  {resending ? 'Sending...' : 'Resend code'}
                </button>
              </div>
            </form>
          )}

          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 20, lineHeight: 1.6 }}>
            Code expires in 10 minutes. Your data is private<br />and accessible only to your email.
          </p>
        </div>

        {/* Features */}
        <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          {[['⚖️', 'Clause Analysis', '12 legal categories'], ['🛡️', 'Risk Scoring', 'AI-powered'], ['☁️', 'Cloud Reports', 'Persistent history']].map(([icon, title, desc]) => (
            <div key={title} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 10px' }}>
              <div style={{ fontSize: 18, marginBottom: 6 }}>{icon}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{title}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
