<script setup>
import { RouterLink, RouterView } from 'vue-router'
import UnitToggler from '@/components/weather/UnitToggler.vue'
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="brand"><h1 class="title">🌞 지역별 날씨 조회</h1></RouterLink>

    <nav class="nav">
      <RouterLink to="/">대시보드</RouterLink>
      <RouterLink to="/map">지도에서 선택</RouterLink>
      <RouterLink to="/about">소개</RouterLink>
      <UnitToggler />
    </nav>
  </header>

  <RouterView />
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  max-width: 960px;
  margin: 0 auto;
  padding: 1rem;
  border-bottom: 1px solid var(--color-border);
}

.brand {
  font-weight: 700;
  color: var(--color-heading);
}

.title {
  font-size: 1.25rem;
  font-weight: 700;
}

.nav {
  display: flex;
  gap: 0.375rem;
}

.nav a {
  padding: 0.375rem 0.875rem;
  border-radius: 999px;
  font-size: 0.9375rem;
}

.nav a:hover {
  background: var(--color-background-mute);
}

.nav a.router-link-exact-active {
  background: rgba(59, 130, 246, 0.14);
  color: #1d4ed8;
  font-weight: 600;
}
</style>
