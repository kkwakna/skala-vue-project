import owmClient from './owmClient'

export const fetchCurrentWeather = async (lat, lon) => {
  const response = await owmClient.get('/data/2.5/weather', {
    params: { lat, lon, units: 'metric', lang: 'kr' },
  })

  return response.data
}

// 현재날씨의 name 은 lang=kr 을 붙여도 영어("Seoul")로 온다.
// country 는 지도에서 찍은 지점이 국내인지 판정하는 데 쓴다 (북한 KP, 일본 JP 로 구분된다)
export const reverseGeocode = async (lat, lon) => {
  const response = await owmClient.get('/geo/1.0/reverse', {
    params: { lat, lon, limit: 1 },
  })

  const place = response.data[0]
  if (!place) return null

  return {
    id: `${lat},${lon}`,
    name: place.local_names?.ko ?? place.name,
    lat,
    lon,
    country: place.country,
  }
}

const requestGeocode = async (query, limit) => {
  const response = await owmClient.get('/geo/1.0/direct', {
    params: { q: query, limit },
  })

  // limit 상한이 5라 국가 필터는 받은 뒤에 건다
  return response.data.filter((place) => place.country === 'KR')
}

export const geocodeCity = async (query, limit = 5) => {
  let places = await requestGeocode(query, limit)

  // 한글 매칭이 들쭉날쭉해서 "강릉"은 0건인데 "강릉시"는 잡힌다
  if (places.length === 0 && /[가-힣]$/.test(query) && !/[시군구]$/.test(query)) {
    places = await requestGeocode(`${query}시`, limit)
  }

  const seen = new Set()

  return places
    .filter((place) => {
      // "서면" 처럼 같은 이름이 여러 건 잡히면 첫 건만 남긴다
      const name = place.local_names?.ko ?? place.name
      if (seen.has(name)) return false
      seen.add(name)
      return true
    })
    .map((place) => ({
      id: `${place.lat},${place.lon}`,
      name: place.local_names?.ko ?? place.name,
      lat: place.lat,
      lon: place.lon,
      state: place.state ?? '',
    }))
}

export const buildIconUrl = (iconCode, size = '2x') =>
  `https://openweathermap.org/img/wn/${iconCode}@${size}.png`
