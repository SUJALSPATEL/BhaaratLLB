import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! })

const MODEL = 'llama-3.3-70b-versatile'

/** Call Groq and return a parsed JSON object */
export async function generateJSON<T>(prompt: string): Promise<T> {
  const res = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.15,
    max_tokens: 4096,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'You are an expert legal analyst AI. Always respond with valid JSON only — no markdown, no explanation, just the JSON object.',
      },
      { role: 'user', content: prompt },
    ],
  })
  const text = res.choices[0]?.message?.content ?? '{}'
  try {
    return JSON.parse(text) as T
  } catch {
    const match = text.match(/```json\n?([\s\S]*?)\n?```/)
    if (match) return JSON.parse(match[1]) as T
    throw new Error(`Failed to parse Groq JSON: ${text.slice(0, 300)}`)
  }
}

/** Call Groq and return plain text */
export async function generateText(prompt: string): Promise<string> {
  const res = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.3,
    max_tokens: 2048,
    messages: [
      {
        role: 'system',
        content: 'You are an expert legal analyst AI. Be concise and precise.',
      },
      { role: 'user', content: prompt },
    ],
  })
  return res.choices[0]?.message?.content ?? ''
}
