import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export interface Town {
  woj: string
  nazwa: string
}

let towns: Town[] | null = null

function loadTowns(): Town[] {
  if (towns) return towns

  const csvPath = resolve(process.cwd(), 'app/data/SIMC_Urzedowy_2026-04-10_filtered.csv')
  const raw = readFileSync(csvPath, 'utf-8')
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

export function getTownCount(): number {
  return loadTowns().length
}

export function getRandomTown() {
  const all = loadTowns()
  const town = all[Math.floor(Math.random() * all.length)]!
  return {
    nazwa: town.nazwa,
    woj: town.woj,
    region: getRegionName(town.woj),
  }
}
