import { GoogleGenAI } from '@google/genai'

function parseTrivia(text: string): string[] {
  try {
    const cleaned = text.replace(/```(?:json)?\n?/g, '').trim()
    const parsed = JSON.parse(cleaned)
    if (Array.isArray(parsed.trivia)) return parsed.trivia
    return []
  } catch {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) {
      try {
        const parsed = JSON.parse(match[0])
        if (Array.isArray(parsed.trivia)) return parsed.trivia
      } catch { /* intentionally empty */ }
    }
    return []
  }
}

export async function fetchTrivia(town: string, region: string): Promise<string[]> {
  const { geminiApiKey, geminiModel } = useRuntimeConfig()
  const ai = new GoogleGenAI({ apiKey: geminiApiKey })

  let wikiContent = ''
  try {
    wikiContent = await getWikiIntro(town, region)
  } catch (err) {
    console.warn(`[trivia] Wikipedia lookup failed for "${town}":`, err)
    return []
  }

  if (!wikiContent.trim()) return []

  try {
    const prompt = `Na podstawie poniższego opisu miejscowości "${town}", wypisz 3 krótkie i najciekawsze ciekawostki po polsku (historyczne, geograficzne lub dziwne fakty, z naciskiem na unikalne cechy miejscowości). Może być też liczba mieszkańców. Nie podawaj województwa, powiatu ani gminy jako ciekawostki. Format: JSON { "trivia": ["...", "...", "..."] }. Jeśli nie ma nic ciekawego lub artykuł nie dotyczy tak naprawdę miejscowości, zwróć { "trivia": [] }.\nOto tekst: ${wikiContent}`

    const result = await ai.models.generateContent({
      model: geminiModel,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    })

    return parseTrivia(result.text ?? '')
  } catch (error) {
    console.error('[trivia] Gemini error:', error)
    return []
  }
}
