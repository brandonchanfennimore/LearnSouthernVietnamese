import type { Question } from '../game/questions.ts'
import { syllables, type Mark } from '../shared/vi.ts'

/** What was off in a typed answer. Vietnamese words are shown lower case, without punctuation. */
export function noteFor(mark: Mark, q: Question, sameSound: boolean): string {
  if (mark.ok) return ''
  const s = syllables(q.vi ?? '')[mark.index]
  const word = (q.vi ?? '').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)?.[mark.index] ?? s?.base ?? ''
  const note = mark.kind === 'tone' ? `Check the tone on “${word}”: it needs ${mark.expected}, you typed ${mark.got}.` : `Check the word “${word}”.`
  return sameSound ? `${note} Many Southerners say these the same way.` : note
}

/** After a first try: where to look, without writing out the answer. */
export function hintFor(mark: Mark, q: Question, sameSound: boolean): string {
  if (mark.ok) return ''
  const all = syllables(q.vi ?? ''), n = all.length, word = `word ${mark.index + 1} of ${n}`
  const hint = mark.kind === 'tone' ? `The letters are right. Check the tone mark${n > 1 ? ` on ${word}` : ''}.`
    : n > 1 ? `Check ${word}.` : `Check the letters. It starts with “${all[0]?.base[0] ?? ''}”.`
  return sameSound ? `${hint} Many Southerners say these the same way.` : hint
}

let current: HTMLAudioElement | null = null
export const stopPlaying = () => { current?.pause(); current = null }

/** The recording that is playing right now, so the teacher and the tone lines can move along with it. A new object each time it starts. */
export interface Playing { src: string; seconds: number }
let playing: Playing | null = null
const watchers = new Set<() => void>()
const speak = (now: Playing | null) => { if (now !== playing) { playing = now; for (const w of watchers) w() } }
export const isSpeaking = () => !!playing
export const nowPlaying = () => playing
export const watchSpeaking = (fn: () => void) => { watchers.add(fn); return () => { watchers.delete(fn) } }

/** Plays to the end. 'stopped' means something paused it, such as a headphone button. */
export async function playThrough(src: string): Promise<'played' | 'stopped' | 'blocked' | 'failed'> {
  const result = await play(src), audio = current
  if (result !== 'played') return result
  if (!audio) return 'stopped'
  if (audio.ended) return 'played'
  if (audio.paused) return 'stopped'
  return new Promise(done => {
    audio.onended = () => done('played')
    audio.onpause = () => { if (!audio.ended) done('stopped') }
    audio.onerror = () => done('failed')
  })
}

/** src is a path under public/audio, or a blob: address. Only one thing plays at a time. */
export async function play(src: string): Promise<'played' | 'blocked' | 'failed'> {
  stopPlaying()
  const audio = current = new Audio(src.startsWith('blob:') ? src : `/audio/${src}`)
  audio.addEventListener('playing', () => { if (audio === current) speak({ src, seconds: audio.duration }) })
  for (const end of ['pause', 'ended', 'error']) audio.addEventListener(end, () => { if (audio === current || !current) speak(null) })
  try {
    await audio.play()
    return 'played'
  } catch (e) {
    const name = (e as Error).name
    // AbortError: something else started playing first.
    return name === 'NotAllowedError' ? 'blocked' : name === 'AbortError' ? 'played' : 'failed'
  }
}
