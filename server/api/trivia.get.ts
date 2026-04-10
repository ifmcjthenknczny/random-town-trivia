export default defineEventHandler(async (event) => {
  const { town, region } = getQuery(event)

  if (!town || typeof town !== 'string') {
    throw createError({ statusCode: 400, message: 'Missing "town" query parameter' })
  }
  if (!region || typeof region !== 'string') {
    throw createError({ statusCode: 400, message: 'Missing "region" query parameter' })
  }

  const trivia = await fetchTrivia(town, region)
  return { trivia }
})
