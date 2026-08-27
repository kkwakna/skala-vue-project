export const toCityWeather = (city, data) => ({
  id: city.id,
  name: city.name,
  lat: city.lat,
  lon: city.lon,
  temp: data.main.temp,
  feelsLike: data.main.feels_like,
  humidity: data.main.humidity,
  windSpeed: data.wind.speed,
  description: data.weather[0].description,
  icon: data.weather[0].icon,
})

export const resolveErrorMessage = (error) => {
  const status = error.response?.status

  if (status === 401) return 'API 키가 유효하지 않습니다. 발급 직후라면 활성화까지 기다려 주세요.'
  if (status === 404) return '해당 위치의 날씨 정보를 찾을 수 없습니다.'
  if (status === 429) return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.'

  return '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

// 지오코딩 좌표는 기본 목록과 소수점 아래가 미세하게 다르다 (0.05도 ≈ 5km)
export const isSameSpot = (a, b, tolerance = 0.05) =>
  Math.abs(a.lat - b.lat) < tolerance && Math.abs(a.lon - b.lon) < tolerance

// 원본 데이터는 섭씨 숫자이므로 표시 직전에만 변환한다
export const toDisplayTemp = (celsius, unit) =>
  unit === 'fahrenheit' ? Math.round((celsius * 9) / 5 + 32) : Math.round(celsius)
