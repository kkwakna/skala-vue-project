import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'weather:unit'

export const useConfigStore = defineStore('config', () => {
  // 1. State: 온도 단위
  const unit = ref(localStorage.getItem(STORAGE_KEY) || 'celsius')

  // 2. Getters: 현재 단위 기호
  const unitSymbol = computed(() => (unit.value === 'celsius' ? '℃' : '℉'))

  // 3. Actions: 섭씨 ↔ 화씨 전환
  function toggleUnit() {
    unit.value = unit.value === 'celsius' ? 'fahrenheit' : 'celsius'
    localStorage.setItem(STORAGE_KEY, unit.value)
  }

  return { unit, unitSymbol, toggleUnit }
})
