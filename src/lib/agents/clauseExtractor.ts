import { generateJSON } from '@/lib/groq'

export type ExtractedClause = {
  clause_index: number
  title: string
  text: string
  clause_type:
    | 'non-compete'
    | 'ip-ownership'
    | 'arbitration'
    | 'liability'
    | 'privacy'
    | 'termination'
    | 'payment'
    | 'renewal'
    | 'indemnification'
    | 'governing-law'
    | 'other'
}

export type ContractMeta = {
  contract_type: string
  party_a: string
  party_b: string
  executive_summary: string
}

const PROMPT = (text: string) => `
You are an expert Indian contract law analyst. Extract and classify all major clauses from the contract below.

INSTRUCTIONS:
- Split the contract into 8-20 distinct, self-contained clauses
- Each clause must represent one legal obligation, right, or provision
- Classify each clause type from: non-compete, ip-ownership, arbitration, liability, privacy, termination, payment, renewal, indemnification, governing-law, other
- Give each clause a short descriptive title (3-6 words)
- Preserve the original clause text accurately

CONTRACT TEXT:
---
${text.slice(0, 14000)}
---

Return ONLY this JSON structure:
{
  "contract_type": "employment|freelance|vendor|rental|privacy|saas|subscription|nda|other",
  "party_a": "First party name or role",
  "party_b": "Second party name or role",
  "executive_summary": "2-3 sentence plain-English summary of this contract",
  "clauses": [
    {
      "clause_index": 1,
      "title": "Short Descriptive Title",
      "text": "The exact clause text from the contract",
      "clause_type": "one of the types above"
    }
  ]
}
`

export async function clauseExtractorAgent(rawText: string): Promise<{
  clauses: ExtractedClause[]
  meta: ContractMeta
}> {
  const result = await generateJSON<{
    contract_type: string
    party_a: string
    party_b: string
    executive_summary: string
    clauses: ExtractedClause[]
  }>(PROMPT(rawText))

  return {
    clauses: (result.clauses || []).map((c, i) => ({
      clause_index: c.clause_index ?? i + 1,
      title: c.title || `Clause ${i + 1}`,
      text: c.text || '',
      clause_type: c.clause_type || 'other',
    })),
    meta: {
      contract_type: result.contract_type || 'other',
      party_a: result.party_a || 'Party A',
      party_b: result.party_b || 'Party B',
      executive_summary: result.executive_summary || '',
    },
  }
}
