<script setup>
import { ref, computed, watch, watchEffect, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BaseDashboardCard from '@/components/common/BaseDashboardCard.vue'
import SearchBar from '@/components/weather/SearchBar.vue'
import WeatherCard from '@/components/weather/WeatherCard.vue'
import { fetchCurrentWeather, geocodeCity } from '@/api/weatherApi'
import { toCityWeather, resolveErrorMessage, isSameSpot, toDisplayTemp } from '@/utils/weather'
import { DEFAULT_CITIES, KOREA_CITIES } from '@/constants/cities'
import { matchesKoreanName } from '@/utils/hangul'
import { debugLog, infoLog, warnLog, errorLog } from '@/utils/logger'
import { ElMessage } from 'element-plus'
import 'element-plus/theme-chalk/el-message.css'
import { useFavoriteStore } from '@/stores/favoriteStore'
import { useConfigStore } from '@/stores/configStore'

const router = useRouter()
const favoriteStore = useFavoriteStore()
const configStore = useConfigStore()

const searchQuery = ref('')
const remoteResults = ref([])
const isSearching = ref(false)

const cards = ref([])
const isLoading = ref(true)
const errorMessage = ref('')
const selectedId = ref('')

const showOnlyFavorites = ref(false)

// OWM 지오코딩은 접두어 검색이 안 된다 ("수" 로는 수원이 안 잡힌다).
// 그래서 전국 시·군 목록에서 먼저 맞춰보고, 없을 때만 API 로 넘어간다
const localResults = computed(() => {
  const keyword = searchQuery.value.trim()
  if (!keyword) return []

  return KOREA_CITIES.filter((city) => matchesKoreanName(city.name, keyword)).slice(0, 8)
})

const searchResults = computed(() =>
  localResults.value.length > 0 ? localResults.value : remoteResults.value,
)

// 즐겨찾기를 위로 끌어올린다
const visibleCards = computed(() => {
  const list = showOnlyFavorites.value
    ? cards.value.filter((city) => favoriteStore.isFavorite(city.id))
    : cards.value

  return [...list].sort(
    (a, b) => Number(favoriteStore.isFavorite(b.id)) - Number(favoriteStore.isFavorite(a.id)),
  )
})

const selectedCity = computed(() => cards.value.find((city) => city.id === selectedId.value))
const loadCity = async (city) => {
  const data = await fetchCurrentWeather(city.lat, city.lon)
  return toCityWeather(city, data)
}

const loadDefaults = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    // 저장해둔 즐겨찾기를 먼저 싣고, 좌표가 겹치는 기본 도시는 건너뛴다
    const targets = [...favoriteStore.favorites]

    DEFAULT_CITIES.forEach((city) => {
      if (!targets.some((target) => isSameSpot(target, city))) {
        targets.push(city)
      }
    })

    cards.value = await Promise.all(targets.map(loadCity))
  } catch (error) {
    errorMessage.value = resolveErrorMessage(error)
    errorLog('[대시보드] 날씨 조회 실패', error)
  } finally {
    isLoading.value = false
  }
}

watch(selectedCity, (newCity) => {
  if (newCity) {
    debugLog(`👀 [watch] ${newCity.name}이(가) 선택되었습니다. (${Math.round(newCity.temp)}℃)`)
  }
})

watch(
  () => configStore.unit,
  (newUnit, oldUnit) => {
    const label = (unit) => (unit === 'celsius' ? '섭씨' : '화씨')
    debugLog(`🌡️ [watch] 온도 단위 변경: ${label(oldUnit)} → ${label(newUnit)}`)
  },
)

watchEffect(() => {
  const keyword = searchQuery.value.trim()
  if (!keyword) return

  const source = localResults.value.length > 0 ? '전국 목록' : 'OpenWeatherMap'
  debugLog(`🔍 [watchEffect] 검색어 "${keyword}" — ${source}에서 조회`)
})

let searchTimer = null

watch(searchQuery, (keyword) => {
  clearTimeout(searchTimer)

  const trimmed = keyword.trim()
  remoteResults.value = []

  // 로컬에서 찾았으면 API 를 부를 이유가 없다
  if (!trimmed || localResults.value.length > 0) {
    isSearching.value = false
    return
  }

  // 무료 플랜이 60 calls/min 이라 타이핑마다 호출하지 않는다
  searchTimer = setTimeout(async () => {
    isSearching.value = true

    infoLog(`🌐 [검색] 전국 목록에 없는 검색어 — OpenWeatherMap 으로 조회합니다 ("${trimmed}")`)

    try {
      remoteResults.value = await geocodeCity(trimmed)
    } catch (error) {
      remoteResults.value = []
      warnLog('[검색] 지오코딩 실패 — 결과 없음으로 처리합니다', error.message)
    } finally {
      isSearching.value = false
    }
  }, 400)
})

const addCity = async (place) => {
  searchQuery.value = ''
  remoteResults.value = []

  const existing = cards.value.find((city) => isSameSpot(city, place))
  if (existing) {
    selectedId.value = existing.id
    return
  }

  try {
    const card = await loadCity(place)
    cards.value.unshift(card)
    selectedId.value = card.id
  } catch (error) {
    errorMessage.value = resolveErrorMessage(error)
    errorLog('[대시보드] 도시 추가 실패', error)
  }
}

const selectCard = (city) => {
  selectedId.value = city.id

  const symbol = configStore.unitSymbol
  const temp = toDisplayTemp(city.temp, configStore.unit)
  const feelsLike = toDisplayTemp(city.feelsLike, configStore.unit)

  // window.alert 은 화면을 멈춰 세운다. 카드를 연달아 볼 수 있도록 토스트로 띄운다
  ElMessage({
    message: `${city.name} · ${temp}${symbol} ${city.description} (체감 ${feelsLike}${symbol} · 습도 ${city.humidity}%)`,
    type: 'info',
    duration: 2500,
    showClose: true,
  })
}

const showDetail = (city) => {
  router.push(`/weather/${city.lat},${city.lon}`)
}

onMounted(loadDefaults)
</script>

<template>
  <section class="weather-home">
    <h1 class="title">🌤️ 대시보드</h1>

    <BaseDashboardCard title="🔍 도시 검색">
      <SearchBar
        :query="searchQuery"
        :results="searchResults"
        :is-searching="isSearching"
        @update-query="searchQuery = $event"
        @select-place="addCity"
      />
    </BaseDashboardCard>

    <BaseDashboardCard title="📋 지역별 날씨 현황">
      <el-checkbox v-model="showOnlyFavorites" class="favorite-filter">
        즐겨찾기만 보기 ({{ favoriteStore.favoriteCount }})
      </el-checkbox>

      <div v-if="isLoading" class="card-grid">
        <el-skeleton v-for="n in 6" :key="n" class="skeleton" :rows="4" animated />
      </div>

      <el-alert v-else-if="errorMessage" :title="errorMessage" type="error" :closable="false">
        <el-button class="retry" size="small" @click="loadDefaults">다시 시도</el-button>
      </el-alert>

      <el-empty v-else-if="visibleCards.length === 0" description="즐겨찾기한 지역이 없습니다" />

      <div v-else class="card-grid">
        <WeatherCard
          v-for="city in visibleCards"
          :key="city.id"
          :city="city"
          :is-selected="city.id === selectedId"
          :is-favorite="favoriteStore.isFavorite(city.id)"
          @select-card="selectCard"
          @click-detail="showDetail"
          @toggle-favorite="favoriteStore.toggleFavorite"
        />
      </div>
    </BaseDashboardCard>
  </section>
</template>

<style scoped>
.weather-home {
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

.retry {
  margin-top: 0.5rem;
}

.favorite-filter {
  margin-bottom: 0.875rem;
}

.skeleton {
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 14px;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 0.875rem;
}
</style>
