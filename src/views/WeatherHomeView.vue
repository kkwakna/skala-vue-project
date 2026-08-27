<script setup>
import { ref, computed, onMounted } from 'vue'
import { fetchCurrentWeather, reverseGeocode, buildIconUrl } from '@/api/weatherApi'
import { toCityWeather, resolveErrorMessage } from '@/utils/weather'

const DEFAULT_SPOT = { id: 'seoul', name: '서울', lat: 37.5665, lon: 126.978 }

const city = ref(null)
// onMounted 에서 곧바로 호출하므로 true 로 시작한다
const isLoading = ref(true)
const errorMessage = ref('')

const iconUrl = computed(() => (city.value ? buildIconUrl(city.value.icon) : ''))

const load = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const { lat, lon } = DEFAULT_SPOT
    const [data, place] = await Promise.all([
      fetchCurrentWeather(lat, lon),
      // 지명 조회가 실패해도 날씨는 보여줘야 하므로 여기서 삼킨다
      reverseGeocode(lat, lon).catch(() => null),
    ])

    city.value = toCityWeather({ ...DEFAULT_SPOT, name: place?.name ?? DEFAULT_SPOT.name }, data)
  } catch (error) {
    errorMessage.value = resolveErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="weather-home">
    <h1 class="title">🌤️ 날씨 대시보드</h1>

    <p v-if="isLoading" class="state">날씨 정보를 불러오는 중…</p>

    <div v-else-if="errorMessage" class="state">
      <p>{{ errorMessage }}</p>
      <button type="button" class="retry" @click="load">다시 시도</button>
    </div>

    <article v-else class="weather-card">
      <h2 class="place">{{ city.name }}</h2>
      <p class="desc">{{ city.description }}</p>

      <div class="card-main">
        <img class="icon" :src="iconUrl" :alt="city.description" width="100" height="100" />
        <p class="temp">{{ Math.round(city.temp) }}<span>°C</span></p>
      </div>

      <dl class="detail">
        <div>
          <dt>체감</dt>
          <dd>{{ Math.round(city.feelsLike) }}°C</dd>
        </div>
        <div>
          <dt>습도</dt>
          <dd>{{ city.humidity }}%</dd>
        </div>
        <div>
          <dt>풍속</dt>
          <dd>{{ city.windSpeed }}m/s</dd>
        </div>
      </dl>
    </article>
  </section>
</template>

<style scoped>
.weather-home {
  max-width: 480px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-heading);
  margin-bottom: 1.5rem;
}

.state {
  padding: 3rem 1rem;
  text-align: center;
}

.retry {
  margin-top: 0.75rem;
  padding: 0.5rem 1.25rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.weather-card {
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 1.5rem;
  background: var(--color-background-soft);
}

.place {
  font-size: 1.375rem;
  font-weight: 600;
  color: var(--color-heading);
}

.desc {
  opacity: 0.75;
}

.card-main {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin: 0.5rem 0 1.25rem;
}

.temp {
  font-size: 3.5rem;
  font-weight: 300;
  line-height: 1;
  color: var(--color-heading);
}

.temp span {
  font-size: 1.5rem;
  vertical-align: super;
}

.detail {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--color-border);
  text-align: center;
}

.detail dt {
  font-size: 0.8125rem;
  opacity: 0.65;
}

.detail dd {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--color-heading);
}
</style>
