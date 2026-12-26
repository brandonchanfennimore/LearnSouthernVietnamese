import type { Question } from './questions.ts'

export interface Session {
  queue: Question[]; tries: 0 | 1; phase: 'ask' | 'retry' | 'reveal' | 'done'
  /** Item ids. clean: right first time every time. missed: got wrong twice. slipped: needed a retry. */
  clean: string[]; missed: string[]; slipped: string[]
}

const add = (list: string[], ids: string[]) => [...new Set([...list, ...ids])]
const without = (list: string[], ids: string[]) => list.filter(x => !ids.includes(x))
const settle = (s: Session): Session => ({ ...s, tries: 0, phase: s.queue.length ? 'ask' : 'done' })

export const startSession = (queue: Question[]): Session => settle({ queue, tries: 0, phase: 'ask', clean: [], missed: [], slipped: [] })

export function answer(s: Session, ok: boolean): Session {
  if (s.phase !== 'ask' && s.phase !== 'retry') return s
  const ids = s.queue[0].itemIds
  if (ok) {
    const clean = s.tries ? s.clean : add(s.clean, ids.filter(id => !s.missed.includes(id) && !s.slipped.includes(id)))
    return settle({ ...s, clean, queue: s.queue.slice(1) })
  }
  const clean = without(s.clean, ids)
  if (!s.tries) return { ...s, clean, tries: 1, phase: 'retry', slipped: add(s.slipped, ids) }
  return { ...s, clean, phase: 'reveal', missed: add(s.missed, ids) }
}

/** After the answer was shown, the question goes to the back. */
export const next = (s: Session): Session => s.phase === 'reveal' ? settle({ ...s, queue: [...s.queue.slice(1), s.queue[0]] }) : s

/** For a refused microphone or a recording that will not play. */
export const skip = (s: Session): Session => s.phase === 'done' ? s : settle({ ...s, queue: s.queue.slice(1) })
