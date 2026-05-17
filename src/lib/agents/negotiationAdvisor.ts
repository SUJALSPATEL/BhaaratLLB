import { generateJSON } from '@/lib/groq'
import type { ExtractedClause } from './clauseExtractor'
import type { RiskAnalysis } from './riskAnalyzer'

export type NegotiationAdvice = {
  negotiation_points: string[]
  safer_alternative: string
  missing_protections: string[]
  priority_level: 'high' | 'medium' | 'low'
}

const PROMPT = (clause: ExtractedClause, risk: RiskAnalysis) => `
You are an expert contract negotiation advisor specializing in Indian employment and commercial law.

A contract signer needs your help negotiating this clause that poses ${risk.severity} risk.

CLAUSE TITLE: ${clause.title}
CLAUSE TEXT: ${clause.text}
RISK SCORE: ${risk.risk_score}/100
RISK FLAGS: ${risk.risk_flags.join(', ')}
WHY RISKY: ${risk.why_risky}

Provide practical negotiation guidance. Return ONLY this JSON:
{
  "negotiation_points": [
    "Specific ask: 'Request that [specific change] be made to this clause'",
    "Specific ask 2",
    "Specific ask 3"
  ],
  "safer_alternative": "A rewritten version of this clause that is fair to both parties — write the actual clause text",
  "missing_protections": [
    "Protection this clause should include but doesn't",
    "Missing protection 2"
  ],
  "priority_level": "high|medium|low"
}

PRIORITY GUIDE:
- high: Negotiate before signing — clause poses serious risk
- medium: Try to negotiate — clause is one-sided
- low: Nice to have — clause is slightly unfavorable
`

export async function negotiationAdvisorAgent(
  clause: ExtractedClause,
  risk: RiskAnalysis
): Promise<NegotiationAdvice> {
  const result = await generateJSON<NegotiationAdvice>(PROMPT(clause, risk))
  return {
    negotiation_points: result.negotiation_points || [],
    safer_alternative: result.safer_alternative || '',
    missing_protections: result.missing_protections || [],
    priority_level: result.priority_level || 'low',
  }
}
