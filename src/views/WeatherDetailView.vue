<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import BaseDashboardCard from '@/components/common/BaseDashboardCard.vue'
import { fetchCurrentWeather, reverseGeocode, buildIconUrl } from '@/api/weatherApi'
import { fetchSunTimes } from '@/api/sunApi'
import SunTimeline from '@/components/weather/SunTimeline.vue'
import { resolveTimeOfDay } from '@/utils/sun'
import { warnLog, errorLog } from '@/utils/logger'
import { resolveErrorMessage, toDisplayTemp } from '@/utils/weather'
import { useConfigStore } from '@/stores/configStore'
import { useFavoriteStore } from '@/stores/favoriteStore'

const route = useRoute()
const configStore = useConfigStore()
const favoriteStore = useFavoriteStore()

const weather = ref(null)
const sun = ref(null)
const placeName = ref('')
const isLoading = ref(true)
const errorMessage = ref('')

// cityId 는 "위도,경도" 형태다. 좌표를 URL 에 담아두면 새로고침해도 다시 조회할 수 있다
const coords = computed(() => {
  const [lat, lon] = String(route.params.cityId).split(',').map(Number)
  return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null
})

const condition = computed(() => weather.value?.weather[0] ?? null)
// 일출·일몰 기준으로 요약 카드 배경을 새벽/낮/노을/밤으로 바꾼다
const timeOfDay = computed(() => resolveTimeOfDay(sun.value))

const showTemp = (celsius) => toDisplayTemp(celsius, configStore.unit)

// 즐겨찾기 저장 형태를 카드/지도와 맞춘다
const favoriteEntry = computed(() =>
  coords.value
    ? { id: `${coords.value.lat},${coords.value.lon}`, name: placeName.value, ...coords.value }
    : null,
)

const sunTime = (unixSeconds) =>
  new Date(unixSeconds * 1000).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Seoul',
  })

const load = async () => {
  if (!coords.value) {
    isLoading.value = false
    errorMessage.value = '잘못된 주소입니다. 대시보드에서 도시를 선택해 주세요.'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const { lat, lon } = coords.value
    const [data, place, sunTimes] = await Promise.all([
      fetchCurrentWeather(lat, lon),
      reverseGeocode(lat, lon).catch((error) => {
        warnLog('[상세] 지명 조회 실패 — 영문명으로 대체합니다', error.message)
        return null
      }),
      // 일출·일몰은 부가 정보라 실패해도 화면을 막지 않는다
      fetchSunTimes(lat, lon).catch((error) => {
        warnLog('[상세] 일출·일몰 조회 실패 — 해당 카드를 숨깁니다', error.message)
        return null
      }),
    ])

    weather.value = data
    placeName.value = place?.name ?? data.name
    sun.value = sunTimes
  } catch (error) {
    errorMessage.value = resolveErrorMessage(error)
    errorLog('[상세] 날씨 조회 실패', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="detail-view">
    <RouterLink to="/" class="back">← 대시보드로 돌아가기</RouterLink>

    <p v-if="isLoading" class="state">날씨 정보를 불러오는 중…</p>

    <div v-else-if="errorMessage" class="state">
      <p>{{ errorMessage }}</p>
      <button type="button" class="retry" @click="load">다시 시도</button>
    </div>

    <template v-else>
      <header class="head">
        <h1 class="place">{{ placeName }}</h1>
        <p class="coord">{{ coords.lat.toFixed(4) }}, {{ coords.lon.toFixed(4) }}</p>

        <button
          type="button"
          class="favorite-button"
          :class="{ on: favoriteStore.isFavorite(favoriteEntry.id) }"
          :title="favoriteStore.isFavorite(favoriteEntry.id) ? '즐겨찾기 해제' : '즐겨찾기 추가'"
          @click="favoriteStore.toggleFavorite(favoriteEntry)"
        >
          {{ favoriteStore.isFavorite(favoriteEntry.id) ? '★' : '☆' }}
        </button>
      </header>

      <BaseDashboardCard>
        <div class="summary" :class="timeOfDay">
          <img
            :src="buildIconUrl(condition.icon, '4x')"
            :alt="condition.description"
            width="140"
            height="140"
          />
          <div>
            <p class="temp">{{ showTemp(weather.main.temp) }}{{ configStore.unitSymbol }}</p>
            <p class="desc">{{ condition.description }}</p>
            <p class="range">
              최저 {{ showTemp(weather.main.temp_min) }}° / 최고
              {{ showTemp(weather.main.temp_max) }}°
            </p>
          </div>
        </div>
      </BaseDashboardCard>

      <BaseDashboardCard v-if="sun" title="🌅 일출과 일몰">
        <SunTimeline :sun="sun" />
      </BaseDashboardCard>

      <BaseDashboardCard title="📊 상세 기상 관측">
        <dl class="metrics">
          <div>
            <dt>체감온도</dt>
            <dd>{{ showTemp(weather.main.feels_like) }}{{ configStore.unitSymbol }}</dd>
          </div>
          <div>
            <dt>습도</dt>
            <dd>{{ weather.main.humidity }}%</dd>
          </div>
          <div>
            <dt>기압</dt>
            <dd>{{ weather.main.pressure }}hPa</dd>
          </div>
          <div>
            <dt>풍속</dt>
            <dd>{{ weather.wind.speed }}m/s</dd>
          </div>
          <div>
            <dt>구름량</dt>
            <dd>{{ weather.clouds.all }}%</dd>
          </div>
          <div>
            <dt>가시거리</dt>
            <dd>{{ (weather.visibility / 1000).toFixed(1) }}km</dd>
          </div>
          <div>
            <dt>일출</dt>
            <dd>{{ sunTime(weather.sys.sunrise) }}</dd>
          </div>
          <div>
            <dt>일몰</dt>
            <dd>{{ sunTime(weather.sys.sunset) }}</dd>
          </div>
        </dl>
      </BaseDashboardCard>
    </template>
  </section>
</template>

<style scoped>
.detail-view {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1rem;
  display: grid;
  gap: 1rem;
}

.back {
  font-size: 0.875rem;
  opacity: 0.7;
}

.back:hover {
  opacity: 1;
}

.head {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
}

.place {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--color-heading);
}

.coord {
  font-size: 0.8125rem;
  opacity: 0.6;
}

.favorite-button {
  margin-left: auto;
  padding: 0.25rem 0.5rem;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 1.375rem;
  line-height: 1;
  opacity: 0.45;
  cursor: pointer;
}

.favorite-button:hover {
  opacity: 0.8;
}

.favorite-button.on {
  color: #eab308;
  opacity: 1;
}

.state {
  padding: 3rem 0;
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

.summary {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: -1.25rem;
  padding: 1.25rem;
  border-radius: 15px;
}

.summary.dawn {
  background: linear-gradient(135deg, #1e3a5f 0%, #7c5295 60%, #f0a868 100%);
  color: #fff;
}

.summary.day {
  background: linear-gradient(135deg, #4a9fe8 0%, #8ecae6 60%, #ffd97d 100%);
  color: #10243a;
}

.summary.dusk {
  background: linear-gradient(135deg, #f0a868 0%, #e0685e 60%, #6b3f7a 100%);
  color: #fff;
}

.summary.night {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #334970 100%);
  color: #fff;
}

.summary :is(.temp, .desc, .range) {
  color: inherit;
}

.temp {
  font-size: 3rem;
  font-weight: 300;
  line-height: 1;
  color: var(--color-heading);
}

.desc {
  font-size: 1.125rem;
  opacity: 0.75;
}

.range {
  margin-top: 0.25rem;
  font-size: 0.875rem;
  opacity: 0.6;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 1rem 0.75rem;
  text-align: center;
}

.metrics dt {
  font-size: 0.8125rem;
  opacity: 0.6;
}

.metrics dd {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-heading);
}
</style>
