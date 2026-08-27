<script setup>
import { computed } from 'vue'
import { buildIconUrl } from '@/api/weatherApi'

const props = defineProps({
  city: { type: Object, required: true },
  isSelected: { type: Boolean, default: false },
})

const emit = defineEmits(['select-card', 'click-detail'])

const iconUrl = computed(() => buildIconUrl(props.city.icon))
const isHot = computed(() => props.city.temp >= 25)
</script>

<template>
  <article class="weather-card" :class="{ selected: isSelected }" @click="emit('select-card', city)">
    <header class="card-head">
      <h3 class="place">{{ city.name }}</h3>
      <!-- .stop 없으면 카드의 select-card 까지 같이 터진다 -->
      <button type="button" class="detail-button" @click.stop="emit('click-detail', city)">
        상세보기
      </button>
    </header>

    <div class="card-body">
      <img class="icon" :src="iconUrl" :alt="city.description" width="60" height="60" />
      <div class="summary">
        <p class="temp">{{ Math.round(city.temp) }}°C</p>
        <p class="desc">{{ city.description }}</p>
      </div>
    </div>

    <p v-if="isHot" class="label label-hot">🔥 더움 (25도 이상)</p>
    <p v-else class="label label-cool">❄️ 선선함 (25도 미만)</p>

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
</template>

<style scoped>
.weather-card {
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 1rem;
  background: var(--color-background);
  cursor: pointer;
  transition:
    border-color 0.2s,
    transform 0.2s;
}

.weather-card:hover {
  border-color: var(--color-border-hover);
  transform: translateY(-2px);
}

.weather-card.selected {
  border-color: #4b9cd3;
  box-shadow: 0 0 0 1px #4b9cd3;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.place {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-heading);
}

.detail-button {
  padding: 0.25rem 0.625rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font-size: 0.8125rem;
  cursor: pointer;
}

.detail-button:hover {
  background: var(--color-background-mute);
}

.card-body {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.icon {
  width: 60px;
  height: 60px;
}

.temp {
  font-size: 1.75rem;
  font-weight: 300;
  line-height: 1.1;
  color: var(--color-heading);
}

.desc {
  font-size: 0.875rem;
  opacity: 0.7;
}

.label {
  display: inline-block;
  margin-bottom: 0.75rem;
  padding: 0.1875rem 0.625rem;
  border-radius: 999px;
  font-size: 0.8125rem;
}

.label-hot {
  background: rgba(232, 93, 47, 0.14);
  color: #c2410c;
}

.label-cool {
  background: rgba(59, 130, 246, 0.14);
  color: #1d4ed8;
}

.detail {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.375rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border);
  text-align: center;
}

.detail dt {
  font-size: 0.75rem;
  opacity: 0.6;
}

.detail dd {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-heading);
}
</style>
