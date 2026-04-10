export interface Town {
  woj: string
  nazwa: string
}

let towns: Town[] | null = null

async function loadTowns(): Promise<Town[]> {
  if (towns) return towns

  // server/assets/ is bundled by Nitro and available via useStorage('assets:server')
  const raw = await useStorage('assets:server').getItem<string>('SIMC_Urzedowy_2026-04-10_filtered.csv')
  if (!raw) throw new Error('[towns] CSV asset not found in server/assets/')

  const lines = raw.split('\n').filter(Boolean)

  towns = lines.slice(1).map((line) => {
    const sep = line.indexOf(';')
    return {
      woj: line.slice(0, sep).trim(),
      nazwa: line.slice(sep + 1).trim(),
    }
  })

  console.log(`[towns] Loaded ${towns.length} entries`)
  return towns
}

export async function getTownCount(): Promise<number> {
  return (await loadTowns()).length
}

export async function getRandomTown() {
  const all = await loadTowns()
  const town = all[Math.floor(Math.random() * all.length)]!
  return {
    nazwa: town.nazwa,
    region: getRegionName(town.woj),
  }
}
