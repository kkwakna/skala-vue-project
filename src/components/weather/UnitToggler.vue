<script setup>
import { useConfigStore } from '@/stores/configStore'

const configStore = useConfigStore()
</script>

<template>
  <el-button
    class="unit-toggler"
    circle
    :title="configStore.unit === 'celsius' ? '화씨로 전환' : '섭씨로 전환'"
    @click="configStore.toggleUnit"
  >
    {{ configStore.unitSymbol }}
  </el-button>
</template>

<style scoped>
.unit-toggler {
  font-weight: 600;
}
</style>
