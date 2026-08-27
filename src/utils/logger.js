// debug < info < warn < error 순으로 심각도가 높다.
// VITE_LOG_LEVEL 에 지정한 단계와 그보다 심각한 로그만 출력한다.
//
// 객체 조회가 아니라 문자열 비교로 판정하는 이유:
// Vite 가 import.meta.env.VITE_LOG_LEVEL 을 리터럴로 치환하므로
// 'error' === 'debug' 같은 식이 빌드 시 상수로 접히고,
// 꺼진 단계의 로그는 호출부째로 번들에서 제거된다.
const level = import.meta.env.VITE_LOG_LEVEL ?? 'debug'

const debugEnabled = level === 'debug'
const infoEnabled = debugEnabled || level === 'info'
const warnEnabled = infoEnabled || level === 'warn'
const errorEnabled = warnEnabled || level === 'error'

// 상태 변화 추적 — 개발에서만
export const debugLog = (...args) => {
  if (!debugEnabled) return
  console.log(...args)
}

// 동작 흐름 — 개발·검증
export const infoLog = (...args) => {
  if (!infoEnabled) return
  console.info(...args)
}

// 일부 기능이 실패했지만 화면은 살아있는 경우 — 개발·검증
export const warnLog = (...args) => {
  if (!warnEnabled) return
  console.warn(...args)
}

// 사용자에게 에러를 보여준 경우 — 모든 환경
export const errorLog = (...args) => {
  if (!errorEnabled) return
  console.error(...args)
}

export const appMode = import.meta.env.VITE_APP_MODE ?? '개발'
