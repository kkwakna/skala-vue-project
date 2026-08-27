<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import BaseDashboardCard from '@/components/common/BaseDashboardCard.vue'
import KoreaWeatherMap from '@/components/map/KoreaWeatherMap.vue'
import { fetchCurrentWeather, reverseGeocode, buildIconUrl } from '@/api/weatherApi'
import { toCityWeather, resolveErrorMessage, toDisplayTemp } from '@/utils/weather'
import { useConfigStore } from '@/stores/configStore'
import { useFavoriteStore } from '@/stores/favoriteStore'

const router = useRouter()
const configStore = useConfigStore()
const favoriteStore = useFavoriteStore()

const picked = ref(null)
const isLoading = ref(false)
const message = ref('')

const pickLocation = async ({ lat, lon }) => {
  isLoading.value = true
  message.value = ''
  picked.value = null

  try {
    const place = await reverseGeocode(lat, lon)

    if (!place) {
      message.value = '위치를 확인할 수 없는 지점입니다. 육지에 가까운 곳을 클릭해 주세요.'
      return
    }

    // 사각형 범위 안에도 북한(KP)·대마도(JP)가 들어오므로 국가 코드로 한 번 더 거른다
    if (place.country !== 'KR') {
      message.value = `대한민국 밖(${place.name})은 조회할 수 없습니다.`
      return
    }

    const data = await fetchCurrentWeather(lat, lon)
    picked.value = toCityWeather(place, data)
  } catch (error) {
    message.value = resolveErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const displayTemp = computed(() =>
  picked.value ? toDisplayTemp(picked.value.temp, configStore.unit) : 0,
)
const displayFeelsLike = computed(() =>
  picked.value ? toDisplayTemp(picked.value.feelsLike, configStore.unit) : 0,
)

const openDetail = () => {
  router.push(`/weather/${picked.value.lat},${picked.value.lon}`)
}
</script>

<template>
  <section class="map-view">
    <h1 class="title">🗺️ 지도에서 위치 선택</h1>

    <BaseDashboardCard>
      <KoreaWeatherMap @pick-location="pickLocation" />
      <p class="guide">지도를 클릭하면 해당 지점의 날씨를 조회합니다. (대한민국 내륙·근해만 지원)</p>
    </BaseDashboardCard>

    <BaseDashboardCard title="📍 선택한 지점">
      <p v-if="isLoading" class="state">날씨 정보를 불러오는 중…</p>
      <p v-else-if="message" class="state">{{ message }}</p>

      <div v-else-if="picked" class="picked">
        <div class="picked-head">
          <h2 class="place">{{ picked.name }}</h2>
          <p class="coord">{{ picked.lat.toFixed(4) }}, {{ picked.lon.toFixed(4) }}</p>
        </div>

        <div class="picked-body">
          <img :src="buildIconUrl(picked.icon)" :alt="picked.description" width="80" height="80" />
          <div>
            <p class="temp">{{ displayTemp }}{{ configStore.unitSymbol }}</p>
            <p class="desc">{{ picked.description }}</p>
          </div>
        </div>

        <dl class="detail">
          <div>
            <dt>체감</dt>
            <dd>{{ displayFeelsLike }}{{ configStore.unitSymbol }}</dd>
          </div>
          <div>
            <dt>습도</dt>
            <dd>{{ picked.humidity }}%</dd>
          </div>
          <div>
            <dt>풍속</dt>
            <dd>{{ picked.windSpeed }}m/s</dd>
          </div>
        </dl>

        <div class="actions">
          <button
            type="button"
            class="favorite-button"
            :class="{ on: favoriteStore.isFavorite(picked.id) }"
            @click="favoriteStore.toggleFavorite(picked)"
          >
            {{ favoriteStore.isFavorite(picked.id) ? '★ 즐겨찾기 해제' : '☆ 즐겨찾기 추가' }}
          </button>
          <button type="button" class="detail-button" @click="openDetail">상세보기</button>
        </div>
      </div>

      <p v-else class="state">아직 선택한 지점이 없습니다.</p>
    </BaseDashboardCard>
  </section>
</template>

<style scoped>
.map-view {
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1rem;
  display: grid;
  gap: 1rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-heading);
}

.guide {
  margin-top: 0.625rem;
  font-size: 0.8125rem;
  opacity: 0.65;
}

.state {
  padding: 1.5rem 0;
  text-align: center;
  opacity: 0.8;
}

.picked-head {
  display: flex;
  align-items: baseline;
  gap: 0.625rem;
}

.place {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-heading);
}

.coord {
  font-size: 0.8125rem;
  opacity: 0.6;
}

.picked-body {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.25rem 0 1rem;
}

.temp {
  font-size: 2.25rem;
  font-weight: 300;
  line-height: 1.1;
  color: var(--color-heading);
}

.desc {
  opacity: 0.7;
}

.detail {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
  text-align: center;
}

.detail dt {
  font-size: 0.75rem;
  opacity: 0.6;
}

.detail dd {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-heading);
}

.actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

.favorite-button {
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.favorite-button.on {
  border-color: #eab308;
  color: #a16207;
}

.detail-button {
  padding: 0.5rem 1.25rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.detail-button:hover {
  background: var(--color-background-mute);
}
</style>
