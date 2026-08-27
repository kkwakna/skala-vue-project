<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="not-found">
    <p class="code">404</p>
    <h1 class="title">페이지를 찾을 수 없습니다</h1>
    <p class="path">{{ route.fullPath }}</p>

    <RouterLink to="/" class="home-link">대시보드로 돌아가기</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  max-width: 480px;
  margin: 0 auto;
  padding: 5rem 1rem;
  text-align: center;
}

.code {
  font-size: 3.5rem;
  font-weight: 700;
  color: var(--color-heading);
  line-height: 1;
}

.title {
  margin: 0.75rem 0 0.5rem;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-heading);
}

.path {
  font-size: 0.875rem;
  opacity: 0.6;
  word-break: break-all;
}

.home-link {
  display: inline-block;
  margin-top: 1.75rem;
  padding: 0.5rem 1.25rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
}

.home-link:hover {
  background: var(--color-background-mute);
}
</style>
