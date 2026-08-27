<script setup>
import { computed } from 'vue'
import {
  formatClock,
  formatDayLength,
  resolveTimeOfDay,
  toTimelineRatio,
  TIME_OF_DAY_LABEL,
} from '@/utils/sun'

const props = defineProps({
  sun: { type: Object, required: true },
  now: { type: Date, default: () => new Date() },
})

const timeOfDay = computed(() => resolveTimeOfDay(props.sun, props.now))
const nowRatio = computed(() => toTimelineRatio(props.sun, props.now))
const sunriseRatio = computed(() => toTimelineRatio(props.sun, props.sun.sunrise))
const sunsetRatio = computed(() => toTimelineRatio(props.sun, props.sun.sunset))
</script>

<template>
  <div class="sun-timeline">
    <div class="summary">
      <span class="badge">{{ TIME_OF_DAY_LABEL[timeOfDay] }}</span>
      <span class="length">낮 길이 {{ formatDayLength(sun.dayLengthSeconds) }}</span>
    </div>

    <div class="track">
      <!-- 일출~일몰 구간을 밝게 칠한다 -->
      <div
        class="daylight"
        :style="{ left: `${sunriseRatio}%`, width: `${sunsetRatio - sunriseRatio}%` }"
      ></div>
      <div class="marker now" :style="{ left: `${nowRatio}%` }"></div>
    </div>

    <dl class="times">
      <div>
        <dt>박명 시작</dt>
        <dd>{{ formatClock(sun.dawnStart) }}</dd>
      </div>
      <div>
        <dt>일출</dt>
        <dd>{{ formatClock(sun.sunrise) }}</dd>
      </div>
      <div>
        <dt>일몰</dt>
        <dd>{{ formatClock(sun.sunset) }}</dd>
      </div>
      <div>
        <dt>박명 종료</dt>
        <dd>{{ formatClock(sun.duskEnd) }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.sun-timeline {
  display: grid;
  gap: 0.75rem;
}

.summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.badge {
  padding: 0.1875rem 0.625rem;
  border-radius: 999px;
  background: var(--color-background-mute);
  font-size: 0.875rem;
  font-weight: 600;
}

.length {
  font-size: 0.875rem;
  opacity: 0.7;
}

.track {
  position: relative;
  height: 0.5rem;
  border-radius: 999px;
  background: linear-gradient(90deg, #1e3a5f, #3b82f6, #1e3a5f);
}

.daylight {
  position: absolute;
  top: 0;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #fbbf24, #fde68a, #fb923c);
}

.marker {
  position: absolute;
  top: 50%;
  width: 0.75rem;
  height: 0.75rem;
  margin-left: -0.375rem;
  border: 2px solid var(--color-background);
  border-radius: 50%;
  background: var(--color-heading);
  transform: translateY(-50%);
}

.times {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.375rem;
  text-align: center;
}

.times dt {
  font-size: 0.75rem;
  opacity: 0.6;
}

.times dd {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-heading);
}
</style>
