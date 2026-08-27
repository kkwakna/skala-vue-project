<script setup>
import { useConfigStore } from '@/stores/configStore'

const configStore = useConfigStore()
</script>

<template>
  <button
    type="button"
    class="unit-toggler"
    :title="configStore.unit === 'celsius' ? '화씨로 전환' : '섭씨로 전환'"
    @click="configStore.toggleUnit"
  >
    {{ configStore.unitSymbol }}
  </button>
</template>

<style scoped>
.unit-toggler {
  min-width: 2.375rem;
  padding: 0.375rem 0.625rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.unit-toggler:hover {
  background: var(--color-background-mute);
}
</style>
