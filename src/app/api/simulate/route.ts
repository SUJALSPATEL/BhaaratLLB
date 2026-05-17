import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { scenarioSimulatorAgent } from '@/lib/agents/scenarioSimulator'

export async function POST(request: NextRequest) {
  try {
    const { contractId, question } = await request.json()

    if (!contractId || !question) {
      return NextResponse.json({ error: 'contractId and question are required' }, { status: 400 })
    }

    // Fetch contract + clauses to build full context
    const [{ data: contract }, { data: clauses }] = await Promise.all([
      supabase
        .from('contracts')
        .select('contract_type, party_a, party_b, executive_summary, raw_text')
        .eq('id', contractId)
        .single(),
      supabase
        .from('clauses')
        .select('title, text, clause_type')
        .eq('contract_id', contractId)
        .limit(20),
    ])

    // Build rich context string for the simulator
    const header = `Contract Type: ${contract?.contract_type || 'unknown'}
Parties: ${contract?.party_a || 'Party A'} and ${contract?.party_b || 'Party B'}
Summary: ${contract?.executive_summary || ''}

KEY CLAUSES:
${(clauses || []).map((c) => `[${c.clause_type.toUpperCase()}] ${c.title}:\n${c.text}`).join('\n\n')}

FULL CONTRACT TEXT:
${contract?.raw_text || ''}`

    const result = await scenarioSimulatorAgent(header, question)

    // Persist simulation
    await supabase.from('simulations').insert({
      contract_id: contractId,
      user_question: question,
      scenario: result.scenario,
      consequence: result.consequence,
      likelihood: result.likelihood,
      recommendations: result.recommendations,
    })

    return NextResponse.json({ simulation: result })
  } catch (error) {
    console.error('[Simulate API Error]', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Simulation failed' },
      { status: 500 }
    )
  }
}
