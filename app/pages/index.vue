<script setup lang="ts">
interface TownResult {
  nazwa: string
  woj: string
  region: string
}

const { data: countData } = await useFetch<{ count: number }>('/api/town-count')

const town = ref<TownResult | null>(null)
const trivia = ref<string[]>([])
const drawLoading = ref(false)
const triviaLoading = ref(false)
const triviaError = ref(false)

const subtitle = computed(() => {
  const n = countData.value?.count
  if (!n) return 'Poznaj ciekawe miejsca w Polsce'
  return `Wylosuj jedną z ${n.toLocaleString('pl-PL')} miejscowości w Polsce`
})

async function drawTown() {
  drawLoading.value = true
  trivia.value = []
  triviaError.value = false

  try {
    town.value = await $fetch('/api/random-town')
  } finally {
    drawLoading.value = false
  }

  if (town.value) {
    triviaLoading.value = true
    try {
      const result = await $fetch<{ trivia: string[] }>('/api/trivia', {
        query: { town: town.value.nazwa, region: town.value.region },
      })
      trivia.value = result.trivia
    } catch {
      triviaError.value = true
    } finally {
      triviaLoading.value = false
    }
  }
}
</script>

<template>
  <div class="page">
    <header class="hero">
      <h1>Losowe Miasto</h1>
      <p class="subtitle">{{ subtitle }}</p>
    </header>

    <button class="draw-btn" :disabled="drawLoading || triviaLoading" @click="drawTown">
      {{ drawLoading ? 'Losuję…' : 'Wylosuj' }}
    </button>

    <Transition name="fade">
      <article v-if="town" class="card">
        <h2 class="town-name">{{ town.nazwa }}</h2>
        <span class="region-badge">woj. {{ town.region }}</span>

        <div v-if="triviaLoading" class="trivia-skeleton">
          <div v-for="i in 3" :key="i" class="skeleton-line" />
        </div>

        <ul v-else-if="trivia.length" class="trivia-list">
          <li v-for="(item, i) in trivia" :key="i">{{ item }}</li>
        </ul>

        <p v-else-if="triviaError" class="trivia-empty">
          Nie udało się załadować ciekawostek.
        </p>

        <p v-else class="trivia-empty">
          Brak ciekawostek dla tego miejsca.
        </p>
      </article>
    </Transition>
  </div>
</template>

<style scoped>
.page {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2.5rem 1rem 4rem;
  background: linear-gradient(160deg, #eef2ff 0%, #f8fafc 100%);
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
}

.hero {
  text-align: center;
  margin-bottom: 2rem;
}

.hero h1 {
  font-size: 1.75rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0;
  letter-spacing: -0.02em;
}

.subtitle {
  margin: 0.4rem 0 0;
  color: #64748b;
  font-size: 0.95rem;
}

.draw-btn {
  width: 100%;
  max-width: 20rem;
  padding: 0.9rem 2rem;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  background: #2563eb;
  border: none;
  border-radius: 0.75rem;
  cursor: pointer;
  transition: background 0.2s, transform 0.1s, box-shadow 0.2s;
  box-shadow: 0 2px 8px rgb(37 99 235 / 0.3);
}

.draw-btn:hover:not(:disabled) {
  background: #1d4ed8;
  box-shadow: 0 4px 14px rgb(37 99 235 / 0.35);
}

.draw-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.draw-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.card {
  width: 100%;
  max-width: 28rem;
  margin-top: 1.5rem;
  padding: 1.5rem;
  background: #fff;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05);
}

.town-name {
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 0.6rem;
}

.region-badge {
  display: inline-block;
  padding: 0.2rem 0.7rem;
  background: #e0e7ff;
  color: #3730a3;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
}

.trivia-list {
  margin: 1.25rem 0 0;
  padding: 0 0 0 1.2rem;
  list-style: disc;
}

.trivia-list li {
  margin-bottom: 0.55rem;
  line-height: 1.55;
  color: #334155;
  font-size: 0.95rem;
}

.trivia-empty {
  margin: 1.25rem 0 0;
  color: #94a3b8;
  font-size: 0.9rem;
  font-style: italic;
}

.trivia-skeleton {
  margin-top: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.skeleton-line {
  height: 0.9rem;
  border-radius: 0.25rem;
  background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite ease-in-out;
}

.skeleton-line:nth-child(1) { width: 100%; }
.skeleton-line:nth-child(2) { width: 85%; }
.skeleton-line:nth-child(3) { width: 70%; }

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (min-width: 640px) {
  .page { padding: 4rem 2rem 5rem; }
  .hero h1 { font-size: 2.25rem; }
  .subtitle { font-size: 1.05rem; }
  .draw-btn { width: auto; min-width: 16rem; }
  .card { padding: 2rem; }
  .town-name { font-size: 1.75rem; }
}
</style>
