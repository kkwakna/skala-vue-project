import axios from 'axios'
import { debugLog, appMode } from '@/utils/logger'

const apiKey = import.meta.env.VITE_OWM_API_KEY

if (!apiKey) {
  console.warn('VITE_OWM_API_KEY 없음 — .env.local 확인')
}

debugLog(`⚙️ [env] ${appMode} 모드로 실행 중`)

// 날씨는 /data/2.5, 지오코딩은 /geo/1.0 이라 도메인까지만 잡는다
const owmClient = axios.create({
  baseURL: 'https://api.openweathermap.org',
  timeout: 8000,
  params: { appid: apiKey },
})

export default owmClient
