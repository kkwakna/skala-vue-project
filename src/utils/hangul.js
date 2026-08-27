const CHOSUNG = [
  'ㄱ',
  'ㄲ',
  'ㄴ',
  'ㄷ',
  'ㄸ',
  'ㄹ',
  'ㅁ',
  'ㅂ',
  'ㅃ',
  'ㅅ',
  'ㅆ',
  'ㅇ',
  'ㅈ',
  'ㅉ',
  'ㅊ',
  'ㅋ',
  'ㅌ',
  'ㅍ',
  'ㅎ',
]

const HANGUL_START = 0xac00
const HANGUL_END = 0xd7a3
// 한 글자당 초성 하나가 중성 21 × 종성 28 = 588 칸을 차지한다
const CHOSUNG_BLOCK = 588

export const toChosung = (text) =>
  [...text]
    .map((char) => {
      const code = char.charCodeAt(0)
      if (code < HANGUL_START || code > HANGUL_END) return char
      return CHOSUNG[Math.floor((code - HANGUL_START) / CHOSUNG_BLOCK)]
    })
    .join('')

const isChosungOnly = (text) => /^[ㄱ-ㅎ]+$/.test(text)

// "ㅅ" 이면 초성으로, "서" 면 앞글자로 맞춰본다
export const matchesKoreanName = (name, keyword) => {
  if (!keyword) return false
  if (isChosungOnly(keyword)) return toChosung(name).startsWith(keyword)

  return name.startsWith(keyword) || name.includes(keyword)
}
