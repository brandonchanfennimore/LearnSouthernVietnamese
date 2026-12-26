import type { Question } from './questions.ts'

export interface Boss { queue: Question[]; hp: number; hearts: number; phase: 'ask' | 'reveal' | 'won' | 'lost'; missed: string[] }

const settle = (b: Boss): Boss => ({ ...b, phase: b.hearts <= 0 ? 'lost' : b.queue.length ? 'ask' : 'won' })

export const startBoss = (queue: Question[]): Boss => ({ queue, hp: queue.length, hearts: 5, phase: 'ask', missed: [] })

export function answerBoss(b: Boss, ok: boolean): Boss {
  if (b.phase !== 'ask') return b
  if (ok) return settle({ ...b, hp: b.hp - 1, queue: b.queue.slice(1) })
  return { ...b, hearts: b.hearts - 1, phase: 'reveal', missed: [...new Set([...b.missed, ...b.queue[0].itemIds])] }
}
export const nextBoss = (b: Boss): Boss => b.phase === 'reveal' ? settle({ ...b, queue: b.queue.slice(1) }) : b
export const skipBoss = (b: Boss): Boss => b.phase === 'ask' ? settle({ ...b, queue: b.queue.slice(1) }) : b
