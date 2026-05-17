import { generateJSON } from '@/lib/groq'
import type { ExtractedClause } from './clauseExtractor'

export type RiskAnalysis = {
  severity: 'high' | 'medium' | 'low' | 'safe'
  risk_score: number
  confidence_score: number
  risk_category: 'financial' | 'employment' | 'ip' | 'privacy' | 'compliance' | 'legal' | 'none'
  risk_flags: string[]
  plain_english_summary: string
  real_world_consequences: string[]
  affected_areas: string[]
  why_risky: string
}

const PROMPT = (clause: ExtractedClause) => `
You are a senior legal risk analyst specializing in Indian employment and commercial contract law.

Analyze the following contract clause for:
- Exploitative terms favoring one party
- Hidden financial liabilities
- Fundamental rights restrictions
- Ambiguous or open-ended obligations
- One-sided enforcement powers

CLAUSE TITLE: ${clause.title}
CLAUSE TYPE: ${clause.clause_type}
CLAUSE TEXT:
---
${clause.text}
---

Return ONLY this JSON:
{
  "severity": "high|medium|low|safe",
  "risk_score": <0-100, where 100 is extremely dangerous>,
  "confidence_score": <0-100, your confidence in this assessment>,
  "risk_category": "financial|employment|ip|privacy|compliance|legal|none",
  "risk_flags": ["specific red flag 1", "specific red flag 2"],
  "plain_english_summary": "1-2 sentences explaining what this clause means in plain language",
  "real_world_consequences": ["What happens to the signer in practice", "consequence 2", "consequence 3"],
  "affected_areas": ["Employment Rights", "Financial Exposure"],
  "why_risky": "Clear explanation of why this clause is risky or problematic"
}

SEVERITY GUIDE:
- high (70-100): Major financial loss, fundamental rights restriction, or significant legal liability
- medium (40-69): One-sided, ambiguous, or could be problematic in specific scenarios
- low (15-39): Slightly unfavorable but manageable and common
- safe (0-14): Standard, fair, and balanced clause
`

export async function riskAnalyzerAgent(clause: ExtractedClause): Promise<RiskAnalysis> {
  const result = await generateJSON<RiskAnalysis>(PROMPT(clause))
  return {
    severity: result.severity || 'safe',
    risk_score: Math.min(100, Math.max(0, result.risk_score ?? 0)),
    confidence_score: Math.min(100, Math.max(0, result.confidence_score ?? 70)),
    risk_category: result.risk_category || 'none',
    risk_flags: result.risk_flags || [],
    plain_english_summary: result.plain_english_summary || '',
    real_world_consequences: result.real_world_consequences || [],
    affected_areas: result.affected_areas || [],
    why_risky: result.why_risky || '',
  }
}
