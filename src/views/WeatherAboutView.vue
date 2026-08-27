<script setup>
const SOURCES = [
  { name: 'OpenWeatherMap - Current Weather', use: '선택한 좌표의 실시간 기상 관측' },
  { name: 'OpenWeatherMap - Geocoding', use: '한글 도시명 ↔ 좌표 변환, 좌표의 지명 조회' },
]
</script>

<template>
  <section class="about-view">
    <h1 class="title">📖 서비스 소개</h1>

    <p class="lead">
      국내 주요 도시의 실시간 날씨를 보여주고, 한글 도시명으로 원하는 지역을 찾아
      상세 기상 관측까지 확인할 수 있는 대시보드입니다.
    </p>

    <h2 class="section-title">주요 기능</h2>
    <ul class="feature-list">
      <li>주요 도시 실시간 날씨 카드 대시보드</li>
      <li>한글 도시명 검색 — 동명의 해외 지역은 걸러내고 국내 후보만 표시</li>
      <li>지점별 상세 기상 관측 (체감온도 · 기압 · 구름량 · 가시거리 · 일출일몰)</li>
    </ul>

    <h2 class="section-title">사용한 데이터</h2>
    <dl class="source-list">
      <div v-for="source in SOURCES" :key="source.name">
        <dt>{{ source.name }}</dt>
        <dd>{{ source.use }}</dd>
      </div>
    </dl>

    <RouterLink to="/" class="home-link">대시보드로 돌아가기</RouterLink>
  </section>
</template>

<style scoped>
.about-view {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-heading);
  margin-bottom: 1rem;
}

.lead {
  line-height: 1.8;
  margin-bottom: 2rem;
}

.section-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--color-heading);
  margin-bottom: 0.75rem;
}

.feature-list {
  margin-bottom: 2rem;
  padding-left: 1.125rem;
}

.feature-list li {
  margin-bottom: 0.375rem;
}

.source-list {
  margin-bottom: 2rem;
  display: grid;
  gap: 0.75rem;
}

.source-list dt {
  font-weight: 600;
  color: var(--color-heading);
}

.source-list dd {
  font-size: 0.9375rem;
  opacity: 0.7;
}

.home-link {
  display: inline-block;
  padding: 0.5rem 1.25rem;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
}

.home-link:hover {
  background: var(--color-background-mute);
}
</style>
