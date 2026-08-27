<script setup>
defineProps({
  title: { type: String, default: '' },
})
</script>

<template>
  <section class="dashboard-card">
    <h2 v-if="title" class="card-title">{{ title }}</h2>

    <slot>표시할 내용이 없습니다.</slot>
  </section>
</template>

<style scoped>
.dashboard-card {
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 1.25rem;
  background: var(--color-background-soft);
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-heading);
  margin-bottom: 0.875rem;
}
</style>
