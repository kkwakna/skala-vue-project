import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'weather:favorites'

const loadFavorites = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    // 저장값이 깨졌으면 무시하고 빈 목록으로 시작한다
    return []
  }
}

export const useFavoriteStore = defineStore('favorite', () => {
  // 1. State: 즐겨찾기한 지점 목록
  const favorites = ref(loadFavorites())

  // 2. Getters
  const favoriteCount = computed(() => favorites.value.length)

  const isFavorite = (id) => favorites.value.some((city) => city.id === id)

  // 3. Actions
  function toggleFavorite(city) {
    if (isFavorite(city.id)) {
      favorites.value = favorites.value.filter((saved) => saved.id !== city.id)
    } else {
      const { id, name, lat, lon } = city
      favorites.value = [...favorites.value, { id, name, lat, lon }]
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.value))
  }

  return { favorites, favoriteCount, isFavorite, toggleFavorite }
})
