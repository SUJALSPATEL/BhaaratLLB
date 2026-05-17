import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import { AuthProvider } from '@/providers/AuthProvider'

export const metadata: Metadata = {
  title: 'BhaaratLLB — AI Legal Contract Intelligence',
  description: 'AI-powered contractual self-defense system. Detect risks, understand implications, and negotiate smarter with BhaaratLLB.',
  keywords: 'legal contract analysis, AI legal, contract risk, legal intelligence, India legal tech',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  )
}
