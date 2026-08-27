<script setup>
const SOURCES = [
  { name: 'OpenWeatherMap - Current Weather', use: '선택한 좌표의 실시간 기상 관측' },
  { name: 'OpenWeatherMap - Geocoding', use: '한글 도시명 ↔ 좌표 변환, 지도 클릭 지점의 지명 조회' },
  { name: 'OpenStreetMap', use: '지도 타일' },
  { name: 'Leaflet', use: '지도 렌더링 및 클릭 이벤트' },
]
</script>

<template>
  <section class="about-view">
    <h1 class="title">📖 서비스 소개</h1>

    <p class="lead">
      지도에서 국내 어느 지점이든 클릭하면 그 좌표의 실시간 날씨를 보여주는 대시보드입니다.
      행정구역으로 등록되지 않은 산·바다 근처도 위도·경도만 있으면 조회할 수 있습니다.
    </p>

    <h2 class="section-title">주요 기능</h2>
    <ul class="feature-list">
      <li>주요 도시 실시간 날씨 카드 대시보드</li>
      <li>한글 도시명 검색 — 동명의 해외 지역은 걸러내고 국내 후보만 표시</li>
      <li>지도 클릭으로 임의 좌표 날씨 조회 — 대한민국 영역만 지원</li>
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
