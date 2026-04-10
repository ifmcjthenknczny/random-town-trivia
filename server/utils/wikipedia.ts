interface WikiQueryResponse {
  query?: {
    pages?: Record<string, { extract?: string }>
  }
}

const WIKI_API = 'https://pl.wikipedia.org/w/api.php'
const USER_AGENT = 'random-town-charades/1.0 (educational project)'

async function fetchExtract(title: string): Promise<string> {
  const data = await $fetch<WikiQueryResponse>(WIKI_API, {
    query: {
      action: 'query',
      titles: title,
      prop: 'extracts',
      exintro: '1',
      explaintext: '1',
      redirects: '1',
      format: 'json',
    },
    headers: { 'User-Agent': USER_AGENT },
  })

  const pages = data.query?.pages
  if (!pages) return ''

  const page = Object.values(pages)[0]
  return page?.extract ?? ''
}

export async function getWikiIntro(town: string, region: string): Promise<string> {
  const exact = await fetchExtract(town)
  if (exact.trim()) return exact

  const qualified = `${town} (województwo ${region})`
  return fetchExtract(qualified)
}
