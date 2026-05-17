import { generateJSON } from '@/lib/groq'
import type { ExtractedClause } from './clauseExtractor'
import type { RiskAnalysis } from './riskAnalyzer'

export type HumanImpact = {
  plain_english_summary: string
  real_world_consequences: string[]
  affected_areas: string[]
  layperson_warning: string
}

const PROMPT = (clause: ExtractedClause, risk: RiskAnalysis) => `
You are a legal interpreter who explains complex contract clauses to non-lawyers in plain, direct language.

CLAUSE: ${clause.title}
CLAUSE TEXT: ${clause.text}
RISK LEVEL: ${risk.severity} (score: ${risk.risk_score}/100)
IDENTIFIED RISKS: ${risk.risk_flags.join(', ')}

Your job: Translate this clause into language an ordinary person can understand and act on.

Return ONLY this JSON:
{
  "plain_english_summary": "2-3 sentences in plain language — what does this clause ACTUALLY mean for the signer?",
  "real_world_consequences": [
    "Specific scenario 1: What could realistically happen to the signer because of this clause",
    "Specific scenario 2",
    "Specific scenario 3"
  ],
  "affected_areas": ["Career", "Finance", "Privacy", "Legal Rights"],
  "layperson_warning": "One sentence direct warning — what should the signer watch out for?"
}
`

export async function humanImpactExplainerAgent(
  clause: ExtractedClause,
  risk: RiskAnalysis
): Promise<HumanImpact> {
  const result = await generateJSON<HumanImpact>(PROMPT(clause, risk))
  return {
    plain_english_summary: result.plain_english_summary || risk.plain_english_summary,
    real_world_consequences: result.real_world_consequences?.length
      ? result.real_world_consequences
      : risk.real_world_consequences,
    affected_areas: result.affected_areas?.length ? result.affected_areas : risk.affected_areas,
    layperson_warning: result.layperson_warning || '',
  }
}
