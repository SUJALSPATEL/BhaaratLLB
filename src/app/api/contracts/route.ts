import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const userId = (session.user as typeof session.user & { id?: string }).id ?? session.user.email ?? 'anonymous'

    const { data: contracts, error } = await supabase
      .from('contracts')
      .select('id, name, file_name, file_type, status, contract_type, overall_risk_score, overall_risk_level, created_at, party_a, party_b')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json({ contracts: contracts || [] })
  } catch (error) {
    console.error('[Contracts List Error]', error)
    return NextResponse.json({ error: 'Failed to fetch contracts' }, { status: 500 })
  }
}
