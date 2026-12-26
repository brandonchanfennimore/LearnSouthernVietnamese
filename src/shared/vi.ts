export type Tone = 'ngang' | 'sắc' | 'huyền' | 'hỏi' | 'ngã' | 'nặng'
/** base keeps ă â ê ô ơ ư đ; only the tone is taken out. */
export interface Syllable { base: string; tone: Tone }
export type Mark =
  | { ok: true }
  | { ok: false; kind: 'tone'; index: number; expected: Tone; got: Tone }
  | { ok: false; kind: 'letters'; index: number }

const TONES: Record<string, Tone> = {
  '\u0300': 'huyền', '\u0301': 'sắc', '\u0303': 'ngã', '\u0309': 'hỏi', '\u0323': 'nặng',
}
const TONE_KEYS: Record<Tone, string> = { ngang: '', sắc: 's', huyền: 'f', hỏi: 'r', ngã: 'x', nặng: 'j' }
const LETTER_KEYS: Record<string, string> = { ă: 'aw', â: 'aa', ê: 'ee', ô: 'oo', ơ: 'ow', ư: 'uw', đ: 'dd' }

const split = new Map<string, Syllable[]>()
/** Splitting off the tone also makes hòa and hoà the same syllable. Remembered, because the question builder asks for the same words constantly. */
export function syllables(text: string): Syllable[] {
  let s = split.get(text)
  if (!s) split.set(text, s = splitText(text))
  return s
}

function splitText(text: string): Syllable[] {
  const words = text.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
  return words.map(word => {
    let tone: Tone = 'ngang'
    const base = [...word.normalize('NFD')].filter(c => {
      if (!TONES[c]) return true
      tone = TONES[c]
      return false
    }).join('').normalize('NFC')
    return { base, tone }
  })
}

function compare(got: Syllable[], want: Syllable[]): Mark {
  const n = Math.max(got.length, want.length)
  for (let i = 0; i < n; i++)
    if (got[i]?.base !== want[i]?.base) return { ok: false, kind: 'letters', index: Math.max(0, Math.min(i, want.length - 1)) }
  const i = want.findIndex((w, k) => w.tone !== got[k].tone)
  return i < 0 ? { ok: true } : { ok: false, kind: 'tone', index: i, expected: want[i].tone, got: got[i].tone }
}

export function checkAnswer(input: string, vi: string, accept: string[] = []): Mark {
  const got = syllables(input)
  if (accept.some(a => compare(got, syllables(a)).ok)) return { ok: true }
  return compare(got, syllables(vi))
}

/** keyCode 229 is how Safari and some keyboards report a key still being composed. */
export const shouldSubmit = (e: { key: string; isComposing: boolean; keyCode: number }): boolean =>
  e.key === 'Enter' && !e.isComposing && e.keyCode !== 229

export const toTelex = (text: string): string =>
  syllables(text).map(s => [...s.base].map(c => LETTER_KEYS[c] ?? c).join('') + TONE_KEYS[s.tone]).join(' ')
