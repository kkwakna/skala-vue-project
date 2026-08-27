<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import BaseDashboardCard from '@/components/common/BaseDashboardCard.vue'
import KoreaWeatherMap from '@/components/map/KoreaWeatherMap.vue'
import { fetchCurrentWeather, reverseGeocode, buildIconUrl } from '@/api/weatherApi'
import { toCityWeather, resolveErrorMessage, toDisplayTemp } from '@/utils/weather'
import { useConfigStore } from '@/stores/configStore'
import { useFavoriteStore } from '@/stores/favoriteStore'
import { infoLog, errorLog } from '@/utils/logger'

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
      infoLog(`🗺️ [지도] 국외 지점 선택 — ${place.country} ${place.name}`)
      return
    }

    const data = await fetchCurrentWeather(lat, lon)
    picked.value = toCityWeather(place, data)
  } catch (error) {
    message.value = resolveErrorMessage(error)
    errorLog('[지도] 선택 지점 조회 실패', error)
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

const clearPick = () => {
  picked.value = null
  message.value = ''
}

const openDetail = () => {
  router.push(`/weather/${picked.value.lat},${picked.value.lon}`)
}
</script>

<template>
  <section class="map-view">
    <h1 class="title">🗺️ 지도에서 위치 선택</h1>

    <BaseDashboardCard>
      <div class="map-shell">
        <KoreaWeatherMap @pick-location="pickLocation" />

        <div v-if="isLoading || message || picked" class="pick-panel">
          <button type="button" class="close-button" title="닫기" @click="clearPick">×</button>

          <p v-if="isLoading" class="panel-state">불러오는 중…</p>
          <p v-else-if="message" class="panel-state">{{ message }}</p>

          <template v-else>
            <h2 class="place">{{ picked.name }}</h2>
            <p class="coord">{{ picked.lat.toFixed(4) }}, {{ picked.lon.toFixed(4) }}</p>

            <div class="panel-body">
              <img
                :src="buildIconUrl(picked.icon)"
                :alt="picked.description"
                width="56"
                height="56"
              />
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
                {{ favoriteStore.isFavorite(picked.id) ? '★ 해제' : '☆ 즐겨찾기' }}
              </button>
              <button type="button" class="detail-button" @click="openDetail">상세보기</button>
            </div>
          </template>
        </div>
      </div>

      <p class="guide">
        지도를 클릭하면 해당 지점의 날씨를 조회합니다. (대한민국 내륙·근해만 지원)
      </p>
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

.map-shell {
  position: relative;
}

.pick-panel {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 15rem;
  padding: 0.875rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 12px;
  background: var(--color-background);
  box-shadow: 0 6px 20px rgb(0 0 0 / 18%);
  /* Leaflet 컨트롤이 800 을 쓰므로 그 위로 올린다 */
  z-index: 1000;
}

.close-button {
  position: absolute;
  top: 0.25rem;
  right: 0.5rem;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 1.25rem;
  line-height: 1;
  opacity: 0.5;
  cursor: pointer;
}

.close-button:hover {
  opacity: 1;
}

.panel-state {
  padding: 0.75rem 0;
  font-size: 0.875rem;
  line-height: 1.5;
}

.place {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--color-heading);
  padding-right: 1.25rem;
}

.coord {
  font-size: 0.75rem;
  opacity: 0.6;
}

.panel-body {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  margin: 0.25rem 0 0.625rem;
}

.temp {
  font-size: 1.625rem;
  font-weight: 300;
  line-height: 1.1;
  color: var(--color-heading);
}

.desc {
  font-size: 0.8125rem;
  opacity: 0.7;
}

.detail {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.25rem;
  padding-top: 0.625rem;
  border-top: 1px solid var(--color-border);
  text-align: center;
}

.detail dt {
  font-size: 0.6875rem;
  opacity: 0.6;
}

.detail dd {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-heading);
}

.actions {
  display: flex;
  gap: 0.375rem;
  margin-top: 0.75rem;
}

.actions button {
  flex: 1;
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.8125rem;
  cursor: pointer;
}

.actions button:hover {
  background: var(--color-background-mute);
}

.favorite-button.on {
  border-color: #eab308;
  color: #a16207;
}

.guide {
  margin-top: 0.625rem;
  font-size: 0.8125rem;
  opacity: 0.65;
}

/* 좁은 화면에서는 지도를 가리지 않게 아래쪽 전체 폭으로 내린다 */
@media (max-width: 34rem) {
  .pick-panel {
    position: static;
    width: auto;
    margin-top: 0.75rem;
    box-shadow: none;
  }
}
</style>
