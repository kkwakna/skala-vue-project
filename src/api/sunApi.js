import axios from 'axios'

const sunClient = axios.create({
  baseURL: 'https://api.sunrise-sunset.org',
  timeout: 8000,
})

// formatted=0 + tzid 를 주면 "2026-08-27T05:56:36+09:00" 형태로 온다.
// 경도 파라미터 이름이 lon 이 아니라 lng 다.
export const fetchSunTimes = async (lat, lon) => {
  const response = await sunClient.get('/json', {
    params: { lat, lng: lon, formatted: 0, tzid: 'Asia/Seoul' },
  })

  const { results } = response.data

  return {
    dawnStart: new Date(results.civil_twilight_begin),
    sunrise: new Date(results.sunrise),
    solarNoon: new Date(results.solar_noon),
    sunset: new Date(results.sunset),
    duskEnd: new Date(results.civil_twilight_end),
    dayLengthSeconds: results.day_length,
  }
}
