import type { Course, Item } from '../shared/types.ts'

export interface Card { key: string; item: Item; to: 'english' | 'vietnamese' }
const SAID_TO = { anyone: '', em: 'Said to em', parents: 'Said to her parents' }

/** The same cards as scripts/build-anki.py: a word goes both ways, a sentence only into Vietnamese. */
export const cardsFor = (items: Item[]): Card[] => items.flatMap(item => [
  ...(item.kind === 'word' ? [{ key: `${item.id}:en`, item, to: 'english' as const }] : []),
  { key: `${item.id}:vi`, item, to: 'vietnamese' as const },
])

/** The small print on the back, as in the Anki deck. */
export function noteOn(item: Item, course: Course): string {
  const example = item.example && course.lessons.flatMap(l => l.items).find(i => i.id === item.example)
  return [item.say && `Sounds like: ${item.say}`, SAID_TO[item.to], !item.checked && 'Not checked yet', example && `In a sentence: ${example.vi} (${example.en})`].filter(Boolean).join('. ')
}

export interface Round { queue: Card[]; done: number; missed: string[]; seen: string[] }
export const startRound = (queue: Card[]): Round => ({ queue, done: 0, missed: [], seen: [] })
/** Got it takes a card out. Again sends it to the back, as Anki does within a sitting. */
export function rate(r: Round, got: boolean): Round {
  const [card, ...rest] = r.queue
  if (!card) return r
  const add = (list: string[]) => [...new Set([...list, card.item.id])]
  return { queue: got ? rest : [...rest, card], done: r.done + Number(got), missed: got ? r.missed : add(r.missed), seen: add(r.seen) }
}
/** Words whose every shown card went right first time. A word with a card still waiting is left out. */
export const cleanOf = (r: Round): string[] => r.seen.filter(id => !r.missed.includes(id) && !r.queue.some(c => c.item.id === id))
