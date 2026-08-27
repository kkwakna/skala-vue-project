<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const emit = defineEmits(['pick-location'])

// 마라도(33.06) ~ 휴전선 위, 서해 ~ 독도(131.87) 를 감싸는 범위
const KOREA_BOUNDS = [
  [32.9, 124.5],
  [38.9, 132.0],
]

const mapEl = ref(null)

let map = null
let marker = null
let resizeObserver = null

// 기본 마커는 번들러에서 아이콘 경로가 깨지므로 원형 마커를 쓴다
const moveMarker = (latlng) => {
  if (marker) {
    marker.setLatLng(latlng)
    return
  }

  marker = L.circleMarker(latlng, {
    radius: 8,
    color: '#1d4ed8',
    weight: 3,
    fillColor: '#ffffff',
    fillOpacity: 1,
  }).addTo(map)
}

onMounted(() => {
  map = L.map(mapEl.value, {
    center: [36.5, 127.8],
    zoom: 7,
    minZoom: 6,
    maxBounds: KOREA_BOUNDS,
    maxBoundsViscosity: 1,
  })

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
    maxZoom: 18,
  }).addTo(map)

  map.on('click', (event) => {
    moveMarker(event.latlng)
    // 소수점 4자리면 약 11m 정확도다. 좌표가 그대로 식별자와 URL 로 쓰이므로 여기서 자른다
    emit('pick-location', {
      lat: Number(event.latlng.lat.toFixed(4)),
      lon: Number(event.latlng.lng.toFixed(4)),
    })
  })

  // 컨테이너 크기가 바뀌면 Leaflet 이 스스로 다시 그리지 않아 타일이 빈 채로 남는다
  resizeObserver = new ResizeObserver(() => map?.invalidateSize())
  resizeObserver.observe(mapEl.value)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  map?.remove()
  map = null
})
</script>

<template>
  <div ref="mapEl" class="map"></div>
</template>

<style scoped>
.map {
  height: 460px;
  border-radius: 12px;
  border: 1px solid var(--color-border);
  z-index: 0;
}
</style>
