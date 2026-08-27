// 환경 변수 값은 항상 문자열이라 'false' 도 truthy 다. 반드시 'true' 와 비교한다
const isDebugEnabled = import.meta.env.VITE_ENABLE_DEBUG_LOG === 'true'

export const debugLog = (...args) => {
  if (!isDebugEnabled) return

  console.log(...args)
}

export const appMode = import.meta.env.VITE_APP_MODE ?? '개발'
