import { generateJSON } from '@/lib/groq'

export type ScenarioSimulation = {
  scenario: string
  consequence: string
  likelihood: 'very likely' | 'likely' | 'possible' | 'unlikely'
  recommendations: string[]
}

const PROMPT = (contractContext: string, question: string) => `
You are a legal scenario simulation expert. A contract signer is asking a "what if" question about their contract.

CONTRACT CONTEXT:
---
${contractContext.slice(0, 10000)}
---

USER QUESTION: "${question}"

Simulate the legal consequence based on the contract text. Be specific, practical, and honest about what could realistically happen.

Return ONLY this JSON:
{
  "scenario": "Restate the scenario clearly in one sentence",
  "consequence": "What would most likely happen legally and practically — be specific and direct (3-5 sentences based on actual contract clauses)",
  "likelihood": "very likely|likely|possible|unlikely",
  "recommendations": [
    "Practical step the user should take",
    "Recommendation 2",
    "Recommendation 3"
  ]
}
`

export async function scenarioSimulatorAgent(
  contractContext: string,
  question: string
): Promise<ScenarioSimulation> {
  const result = await generateJSON<ScenarioSimulation>(PROMPT(contractContext, question))
  return {
    scenario: result.scenario || question,
    consequence: result.consequence || 'Unable to simulate this scenario based on the contract.',
    likelihood: result.likelihood || 'possible',
    recommendations: result.recommendations || [],
  }
}
