import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

// Use service-level anon access (RLS disabled on otp_sessions table)
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

async function sendOTPEmail(email: string, otp: string): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY

  if (!resendKey) {
    // Dev fallback — OTP logged to server console
    console.log(`\n============================`)
    console.log(`  BhaaratLLB OTP for ${email}`)
    console.log(`  CODE: ${otp}`)
    console.log(`  (set RESEND_API_KEY to send real emails)`)
    console.log(`============================\n`)
    return
  }

  const { Resend } = await import('resend')
  const resend = new Resend(resendKey)

  await resend.emails.send({
    from: 'BhaaratLLB <onboarding@resend.dev>',
    to: email,
    replyTo: 'noreply@bhaaratlllb.com',
    subject: `Your BhaaratLLB login code: ${otp}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#07080a;color:#fff;border-radius:12px">
        <div style="margin-bottom:24px">
          <span style="font-size:18px;font-weight:700;letter-spacing:-0.02em">Bhaarat</span><span style="font-size:18px;font-weight:400;color:#888">LLB</span>
          <div style="font-size:10px;letter-spacing:0.12em;color:#666;margin-top:4px">LEGAL INTELLIGENCE PLATFORM</div>
        </div>
        <p style="color:#999;font-size:14px;margin-bottom:24px">Your secure login code is:</p>
        <div style="background:#111;border:1px solid #222;border-radius:10px;padding:24px;text-align:center;margin-bottom:24px">
          <span style="font-size:40px;font-weight:700;letter-spacing:0.15em;color:#fff;font-variant-numeric:tabular-nums">${otp}</span>
        </div>
        <p style="color:#666;font-size:12px;line-height:1.6">This code expires in <strong style="color:#999">10 minutes</strong>. Do not share this code with anyone.<br/>If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  })
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json() as { email?: string }

    const trimmedEmail = email?.trim().toLowerCase()
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
    }

    // Delete any existing OTPs for this email (clean slate)
    await db.from('otp_sessions').delete().eq('email', trimmedEmail)

    const otp = generateOTP()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

    // Store OTP in database
    const { error: insertError } = await db.from('otp_sessions').insert({
      email: trimmedEmail,
      otp_code: otp,
      expires_at: expiresAt,
    })

    if (insertError) {
      console.error('[send-otp] DB error:', insertError)
      return NextResponse.json({ error: 'Failed to generate OTP. Please try again.' }, { status: 500 })
    }

    // Send email (or log to console in dev)
    await sendOTPEmail(trimmedEmail, otp)

    return NextResponse.json({ success: true, message: 'OTP sent to your email.' })
  } catch (err) {
    console.error('[send-otp] Error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
