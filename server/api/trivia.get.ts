import { GoogleGenAI } from '@google/genai'

interface WikiQueryResponse {
  query?: {
    pages?: Record<string, { extract?: string }>
  }
}

async function getWikiIntro(town: string): Promise<string> {
  const data = await $fetch<WikiQueryResponse>('https://pl.wikipedia.org/w/api.php', {
    query: {
      action: 'query',
      titles: town,
      prop: 'extracts',
      exintro: '1',
      explaintext: '1',
      redirects: '1',
      format: 'json',
    },
    headers: {
      'User-Agent': 'random-town-charades/1.0 (educational project)',
    },
  })

  const pages = data.query?.pages
  if (!pages) return ''

  const page = Object.values(pages)[0]
  return page?.extract ?? ''
}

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

export default defineEventHandler(async (event) => {
  const { town } = getQuery(event)

  if (!town || typeof town !== 'string') {
    throw createError({ statusCode: 400, message: 'Missing "town" query parameter' })
  }

  const { geminiApiKey, geminiModel } = useRuntimeConfig()
  const ai = new GoogleGenAI({ apiKey: geminiApiKey })

  let wikiContent = ''
  try {
    wikiContent = await getWikiIntro(town)
  } catch (err) {
    console.warn(`[trivia] Wikipedia lookup failed for "${town}":`, err)
    return { trivia: [] }
  }

  if (!wikiContent.trim()) {
    return { trivia: [] }
  }

  try {
    const prompt = `Na podstawie poniższego opisu miasta ${town}, 
        wypisz 3 krótkie i mega ciekawe ciekawostki po polsku (historyczne, geograficzne lub dziwne fakty, z naciskiem na unikalne cechy miejscowości). Może być też liczba mieszkańców. Nie podawaj województwa, powiatu ani gminy jako ciekawostki. 
        Format: JSON { "trivia": ["...", "...", "..."] }. Jeśli nie ma nic ciekawego lub artykuł nie dotyczy miejscowości, zwróć { "trivia": [] }.
        Oto tekst: ${wikiContent}`;

    const result = await ai.models.generateContent({
      model: geminiModel,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    })

    return { trivia: parseTrivia(result.text ?? '') }
  } catch (error) {
    console.error('[trivia] Gemini error:', error)
    return { trivia: [] }
  }
})
