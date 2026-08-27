export const resolveTimeOfDay = (sun, now = new Date()) => {
  if (!sun) return 'day'

  if (now < sun.dawnStart || now > sun.duskEnd) return 'night'
  if (now < sun.sunrise) return 'dawn'
  if (now > sun.sunset) return 'dusk'

  return 'day'
}

export const TIME_OF_DAY_LABEL = {
  dawn: '🌄 새벽',
  day: '☀️ 낮',
  dusk: '🌇 노을',
  night: '🌙 밤',
}

export const formatClock = (date) =>
  date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Seoul' })

export const formatDayLength = (seconds) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)

  return `${hours}시간 ${minutes}분`
}

// 박명 시작~끝을 0~100 으로 환산해 타임라인 위 위치를 구한다
export const toTimelineRatio = (sun, date) => {
  const total = sun.duskEnd - sun.dawnStart
  const elapsed = date - sun.dawnStart

  return Math.min(100, Math.max(0, (elapsed / total) * 100))
}
