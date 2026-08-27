<script setup>
defineProps({
  query: { type: String, default: '' },
  results: { type: Array, default: () => [] },
  isSearching: { type: Boolean, default: false },
})

const emit = defineEmits(['update-query', 'select-place'])

// v-model 대신 :value + @input — 한글 조합 중에도 값이 반영된다.
// el-input 은 조합(composition) 중 input 을 흘려보내지 않아 이 요구사항을 만족하지 못한다
const onInput = (event) => emit('update-query', event.target.value)

// "서면"처럼 이름이 겹치는 후보가 여러 개라 좌표로 구분한다
const placeMeta = (place) => place.state || `${place.lat.toFixed(2)}, ${place.lon.toFixed(2)}`
</script>

<template>
  <div class="search-bar">
    <input
      class="search-input"
      type="text"
      placeholder="도시 이름을 입력하세요 (예: 강릉)"
      :value="query"
      @input="onInput"
    />

    <p v-if="isSearching" class="hint">검색 중…</p>

    <ul v-else-if="results.length > 0" class="result-list">
      <li v-for="place in results" :key="place.id">
        <button type="button" class="result-item" @click="emit('select-place', place)">
          <span class="result-name">{{ place.name }}</span>
          <span class="result-meta">{{ placeMeta(place) }}</span>
        </button>
      </li>
    </ul>

    <p v-else-if="query.trim()" class="hint">검색 결과가 없습니다.</p>
  </div>
</template>

<style scoped>
.search-bar {
  position: relative;
}

.search-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 10px;
  background: var(--color-background);
  color: inherit;
  font: inherit;
}

.search-input:focus {
  outline: 2px solid #4b9cd3;
  outline-offset: 1px;
}

.hint {
  margin-top: 0.625rem;
  font-size: 0.875rem;
  opacity: 0.65;
}

.result-list {
  margin-top: 0.625rem;
  list-style: none;
  padding: 0;
  display: grid;
  gap: 0.25rem;
}

.result-item {
  width: 100%;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-background);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.result-item:hover {
  border-color: var(--color-border-hover);
}

.result-name {
  font-weight: 600;
  color: var(--color-heading);
}

.result-meta {
  font-size: 0.8125rem;
  opacity: 0.6;
}
</style>
