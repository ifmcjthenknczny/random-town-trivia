import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export interface Town {
  woj: string
  nazwa: string
}

const regionNames: Record<string, string> = {
  '02': 'dolnośląskie',
  '04': 'kujawsko-pomorskie',
  '06': 'lubelskie',
  '08': 'lubuskie',
  '10': 'łódzkie',
  '12': 'małopolskie',
  '14': 'mazowieckie',
  '16': 'opolskie',
  '18': 'podkarpackie',
  '20': 'podlaskie',
  '22': 'pomorskie',
  '24': 'śląskie',
  '26': 'świętokrzyskie',
  '28': 'warmińsko-mazurskie',
  '30': 'wielkopolskie',
  '32': 'zachodniopomorskie',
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

export function getRandomTown() {
  const all = loadTowns()
  const town = all[Math.floor(Math.random() * all.length)]
  return {
    nazwa: town.nazwa,
    woj: town.woj,
    wojewodztwo: regionNames[town.woj] ?? town.woj,
  }
}

export function getRegionName(woj: string): string {
  return regionNames[woj] ?? woj
}
