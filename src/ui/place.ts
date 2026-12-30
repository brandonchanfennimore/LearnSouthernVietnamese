import type { Question } from '../game/questions.ts'
import type { Session } from '../game/session.ts'

export interface RunState { s: Session; step: number; streak: number }
/** Where you are in a lesson. The seed deals the same teaching steps again. */
export interface Place { seed: number; content: string; at: number; passed: number[]; taught: boolean; questions: Question[]; run?: RunState }

const key = (lesson: string) => `idsv.place.${lesson}`
/** Kept until the tab closes, so a reload or a wrong click does not cost a lesson. content: a place from before the lesson was edited is no use. */
export function loadPlace(lesson: string, content: string): Place | null {
  try {
    const p = JSON.parse(sessionStorage.getItem(key(lesson)) ?? 'null') as Place | null
    return p?.content === content ? p : null
  } catch { return null }
}
export const savePlace = (lesson: string, p: Place | null) => {
  try { p ? sessionStorage.setItem(key(lesson), JSON.stringify(p)) : sessionStorage.removeItem(key(lesson)) } catch { /* the lesson still plays, it only cannot be picked up again */ }
}

/** A small random number generator that can be started again from the same number. */
export function seeded(seed: number): () => number {
  return () => {
    seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}
