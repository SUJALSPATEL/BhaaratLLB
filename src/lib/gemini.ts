import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export const geminiModel = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  generationConfig: {
    responseMimeType: 'application/json',
    temperature: 0.2,
  },
})

export const geminiTextModel = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  generationConfig: {
    temperature: 0.3,
  },
})

export async function generateJSON<T>(prompt: string): Promise<T> {
  const result = await geminiModel.generateContent(prompt)
  const text = result.response.text()
  try {
    return JSON.parse(text) as T
  } catch {
    const match = text.match(/```json\n?([\s\S]*?)\n?```/)
    if (match) return JSON.parse(match[1]) as T
    throw new Error(`Failed to parse Gemini JSON response: ${text.slice(0, 200)}`)
  }
}

export async function generateText(prompt: string): Promise<string> {
  const result = await geminiTextModel.generateContent(prompt)
  return result.response.text()
}
