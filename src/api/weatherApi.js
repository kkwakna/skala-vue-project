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

export const buildIconUrl = (iconCode, size = '2x') =>
  `https://openweathermap.org/img/wn/${iconCode}@${size}.png`
