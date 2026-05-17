import { clauseExtractorAgent } from './agents/clauseExtractor'
import { riskAnalyzerAgent } from './agents/riskAnalyzer'
import { negotiationAdvisorAgent } from './agents/negotiationAdvisor'
import { humanImpactExplainerAgent } from './agents/humanImpactExplainer'
import { supabase } from './supabase'
// AI backbone: Groq llama-3.3-70b-versatile (via src/lib/groq.ts)

export type AnalysisPipelineResult = {
  success: boolean
  contractId: string
  clauseCount: number
  highRiskCount: number
  overallRiskScore: number
  error?: string
}

function buildFindings(highRisk: number, score: number, level: string): string[] {
  const findings: string[] = []
  if (highRisk > 0) findings.push(`${highRisk} HIGH RISK clause(s) detected requiring immediate attention`)
  if (score > 70) findings.push('Contract is heavily weighted in favor of the other party')
  if (score > 50) findings.push('Multiple unfavorable terms detected — negotiation recommended')
  if (level === 'safe') findings.push('Contract appears balanced and standard')
  findings.push(`Overall risk score: ${score}/100`)
  return findings
}

const avg = (arr: number[]) =>
  arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0

export async function runAnalysisPipeline(
  contractId: string,
  rawText: string
): Promise<AnalysisPipelineResult> {
  try {
    await supabase.from('contracts').update({ status: 'processing' }).eq('id', contractId)

    // Agent 1: Extract clauses + metadata
    console.log('[Pipeline] Agent 1: Extracting clauses...')
    const { clauses, meta } = await clauseExtractorAgent(rawText)

    await supabase
      .from('contracts')
      .update({
        contract_type: meta.contract_type,
        party_a: meta.party_a,
        party_b: meta.party_b,
        executive_summary: meta.executive_summary,
      })
      .eq('id', contractId)

    const clauseInserts = clauses.map((c) => ({ ...c, contract_id: contractId }))
    const { data: insertedClauses, error: clauseError } = await supabase
      .from('clauses')
      .insert(clauseInserts)
      .select()

    if (clauseError) throw new Error(`Clause insert failed: ${clauseError.message}`)

    console.log(`[Pipeline] Agents 2+3+4: Analyzing ${insertedClauses.length} clauses...`)

    let totalRiskScore = 0
    let highRiskCount = 0
    const financialScores: number[] = []
    const privacyScores: number[] = []
    const employmentScores: number[] = []
    const ipScores: number[] = []
    const complianceScores: number[] = []

    for (const clause of insertedClauses) {
      const originalClause = clauses.find((c) => c.clause_index === clause.clause_index)!

      // Agent 2: Risk Analysis
      const riskAnalysis = await riskAnalyzerAgent(originalClause)
      totalRiskScore += riskAnalysis.risk_score
      if (riskAnalysis.severity === 'high') highRiskCount++

      if (riskAnalysis.risk_category === 'financial') financialScores.push(riskAnalysis.risk_score)
      if (riskAnalysis.risk_category === 'privacy') privacyScores.push(riskAnalysis.risk_score)
      if (riskAnalysis.risk_category === 'employment') employmentScores.push(riskAnalysis.risk_score)
      if (riskAnalysis.risk_category === 'ip') ipScores.push(riskAnalysis.risk_score)
      if (riskAnalysis.risk_category === 'compliance') complianceScores.push(riskAnalysis.risk_score)

      // Agent 3: Human Impact Explanation (enriches risk data with plain English)
      const humanImpact = await humanImpactExplainerAgent(originalClause, riskAnalysis)

      await supabase.from('risk_analyses').insert({
        clause_id: clause.id,
        contract_id: contractId,
        severity: riskAnalysis.severity,
        risk_score: riskAnalysis.risk_score,
        confidence_score: riskAnalysis.confidence_score,
        risk_category: riskAnalysis.risk_category,
        risk_flags: riskAnalysis.risk_flags,
        plain_english_summary: humanImpact.plain_english_summary || riskAnalysis.plain_english_summary,
        real_world_consequences: humanImpact.real_world_consequences.length
          ? humanImpact.real_world_consequences
          : riskAnalysis.real_world_consequences,
        affected_areas: humanImpact.affected_areas.length
          ? humanImpact.affected_areas
          : riskAnalysis.affected_areas,
        why_risky: riskAnalysis.why_risky,
      })

      // Agent 4: Negotiation Advice
      const negotiation = await negotiationAdvisorAgent(originalClause, riskAnalysis)
      await supabase.from('negotiations').insert({
        clause_id: clause.id,
        contract_id: contractId,
        negotiation_points: negotiation.negotiation_points,
        safer_alternative: negotiation.safer_alternative,
        missing_protections: negotiation.missing_protections,
        priority_level: negotiation.priority_level,
      })
    }

    const overallRiskScore = Math.round(totalRiskScore / Math.max(insertedClauses.length, 1))
    const overallRiskLevel =
      overallRiskScore >= 70 ? 'high' :
      overallRiskScore >= 40 ? 'medium' :
      overallRiskScore >= 20 ? 'low' : 'safe'

    const { data: allRisks } = await supabase
      .from('risk_analyses')
      .select('severity')
      .eq('contract_id', contractId)

    const high = allRisks?.filter((r) => r.severity === 'high').length || 0
    const medium = allRisks?.filter((r) => r.severity === 'medium').length || 0
    const low = allRisks?.filter((r) => r.severity === 'low').length || 0
    const safe = allRisks?.filter((r) => r.severity === 'safe').length || 0

    await supabase.from('reports').insert({
      contract_id: contractId,
      financial_risk_score: avg(financialScores),
      privacy_risk_score: avg(privacyScores),
      employment_risk_score: avg(employmentScores),
      ip_risk_score: avg(ipScores),
      compliance_risk_score: avg(complianceScores),
      high_risk_clauses: high,
      medium_risk_clauses: medium,
      low_risk_clauses: low,
      safe_clauses: safe,
      key_findings: buildFindings(highRiskCount, overallRiskScore, overallRiskLevel),
      immediate_actions: high > 0
        ? ['Review all HIGH risk clauses before signing', 'Consult a legal professional', 'Negotiate flagged terms']
        : ['Review clauses carefully', 'Ensure you understand all obligations'],
    })

    await supabase
      .from('contracts')
      .update({ status: 'complete', overall_risk_score: overallRiskScore, overall_risk_level: overallRiskLevel })
      .eq('id', contractId)

    return { success: true, contractId, clauseCount: insertedClauses.length, highRiskCount, overallRiskScore }
  } catch (error) {
    console.error('[Pipeline Error]', error)
    await supabase.from('contracts').update({ status: 'failed' }).eq('id', contractId)
    return {
      success: false,
      contractId,
      clauseCount: 0,
      highRiskCount: 0,
      overallRiskScore: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
