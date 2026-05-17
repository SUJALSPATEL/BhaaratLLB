import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createClient } from '@supabase/supabase-js'

// Server-side Supabase client (RLS disabled on otp_sessions + user_logins)
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'OTP',
      credentials: {
        email: { label: 'Email', type: 'email' },
        otp:   { label: 'OTP',   type: 'text'  },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase()
        const otp   = credentials?.otp?.trim()

        if (!email || !otp) return null

        // Find a valid, unused, non-expired OTP for this email
        const { data: session, error } = await db
          .from('otp_sessions')
          .select('*')
          .eq('email', email)
          .eq('otp_code', otp)
          .eq('used', false)
          .gt('expires_at', new Date().toISOString())
          .order('created_at', { ascending: false })
          .limit(1)
          .single()

        if (error || !session) {
          console.log('[auth] OTP invalid or expired for:', email)
          return null
        }

        // Mark OTP as used (one-time only)
        await db
          .from('otp_sessions')
          .update({ used: true })
          .eq('id', session.id)

        // Record this login in user_logins table
        await db.from('user_logins').insert({
          email,
          user_id: email,
          logged_in_at: new Date().toISOString(),
        })

        return { id: email, email, name: email.split('@')[0] }
      },
    }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  callbacks: {
    jwt({ token, user }) {
      if (user?.email) token.email = user.email
      return token
    },
    session({ session, token }) {
      if (session.user && token.email) {
        session.user.email = token.email as string
        session.user.name  = (token.email as string).split('@')[0]
        ;(session.user as typeof session.user & { id: string }).id = token.email as string
      }
      return session
    },
  },

  pages: {
    signIn: '/login',
    error:  '/login',
  },
}
