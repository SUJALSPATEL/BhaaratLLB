import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const { data: contract, error } = await supabase
      .from('contracts')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 })
    }

    const { data: clauses } = await supabase
      .from('clauses')
      .select('*')
      .eq('contract_id', id)
      .order('clause_index')

    const { data: riskAnalyses } = await supabase
      .from('risk_analyses')
      .select('*')
      .eq('contract_id', id)

    const { data: negotiations } = await supabase
      .from('negotiations')
      .select('*')
      .eq('contract_id', id)

    const { data: report } = await supabase
      .from('reports')
      .select('*')
      .eq('contract_id', id)
      .single()

    const { data: simulations } = await supabase
      .from('simulations')
      .select('*')
      .eq('contract_id', id)
      .order('created_at', { ascending: false })

    return NextResponse.json({
      contract,
      clauses: clauses || [],
      riskAnalyses: riskAnalyses || [],
      negotiations: negotiations || [],
      report: report || null,
      simulations: simulations || [],
    })
  } catch (error) {
    console.error('[Contract API Error]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
