# Random Town Charades

A mobile-first Nuxt 4 app that draws a random Polish town from an official TERYT registry and generates fun trivia about it using Wikipedia + Gemini AI.

## How it works

1. Click **Wylosuj** — the app picks a random locality from a database of ~102k entries loaded into memory at server startup.
2. The town name and its voivodeship are shown immediately.
3. In the background, the server fetches the Polish Wikipedia intro for that town and sends it to Gemini, which returns 3 short interesting facts.
4. If the Wikipedia article is a disambiguation page (e.g. *Siedliska*), the lookup automatically retries with the voivodeship qualifier (*Siedliska (województwo dolnośląskie)*).

## Stack

- **[Nuxt 4](https://nuxt.com)** — full-stack Vue framework (SSR + Nitro server)
- **[Gemini API](https://ai.google.dev)** via `@google/genai`
- **Polish Wikipedia** via MediaWiki REST API (no extra dependency)
- **TERYT SIMC registry** — official list of Polish localities from [GUS](https://eteryt.stat.gov.pl)

## Project structure

```
server/
  api/
    random-town.get.ts   # draws a random town
    trivia.get.ts        # fetches Wikipedia + generates trivia
    town-count.get.ts    # returns total number of loaded localities
  assets/
    SIMC_Urzedowy_*.csv  # filtered TERYT dataset — bundled by Nitro, available on Vercel
  utils/
    towns.ts             # CSV loader (lazy, cached in memory via useStorage)
    regions.ts           # voivodeship code → name mapping
    wikipedia.ts         # MediaWiki API with disambiguation fallback
    trivia.ts            # Gemini prompt + JSON parsing
app/
  pages/
    index.vue            # main page
  data/
    SIMC_Urzedowy_*.csv  # source CSV (also kept here for reference / scripts)
```

## Setup

```bash
cp .env.example .env
# fill in your API key
yarn install
yarn dev
```

## Environment variables

| Variable | Description |
|---|---|
| `NUXT_GEMINI_API_KEY` | Google Gemini API key |
| `NUXT_GEMINI_MODEL` | Model name, e.g. `gemini-2.5-flash-lite` |

## License

This work is licensed under a [Creative Commons Attribution-NonCommercial 4.0 International License](https://creativecommons.org/licenses/by-nc/4.0/).

## Contact

For questions or feedback, please reach out via GitHub.
[ifmcjthenknczny](https://github.com/ifmcjthenknczny)  

Project Link: [https://github.com/ifmcjthenknczny/random-town-trivia](https://github.com/ifmcjthenknczny/random-town-trivia)