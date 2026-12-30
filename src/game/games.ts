import { shapeOf, type Shape } from '../shared/pitch.ts'
import { sameSound } from '../shared/sounds.ts'
import type { Course, Item } from '../shared/types.ts'
import { checkAnswer, syllables } from '../shared/vi.ts'
import { canType, gist, likeness, shuffle } from './questions.ts'

export type GameId = 'hop' | 'line' | 'boats' | 'tapes'
type Rng = () => number
/** Words answered right first time and words missed go to review. best is what the high score counts. */
export interface Played { score: number; of: number; clean: string[]; missed: string[]
  /** How far a game got when it ended early. */
  reached?: number }

export const toneOf = (i: Item): Shape => shapeOf(syllables(i.vi)[0].tone)
const heardWords = (items: Item[]) => items.filter(i => i.kind === 'word' && i.audio)
const oneSyllable = (items: Item[]) => heardWords(items).filter(i => syllables(i.vi).length === 1)
const said = (items: Item[], to: Item['to']) => items.filter(i => i.kind === 'sentence' && i.to === to)

/** Whether these words are enough for a game. */
const ENOUGH: Record<GameId, (items: Item[], typing: boolean) => boolean> = {
  hop: items => heardWords(items).length >= 6,
  line: items => [...Map.groupBy(oneSyllable(items), toneOf).values()].filter(l => l.length > 1).length === 5,
  boats: (items, typing) => typing && items.filter(i => i.kind === 'word').length >= 6,
  tapes: items => said(items, 'em').length > 4 && said(items, 'parents').length > 4,
}
/** Words come from this unit's finished lessons, so a game never shows one that was not taught. */
export function poolFor(course: Course, unit: number, finished: string[]): Item[] {
  return course.lessons.filter(l => l.unit === unit && finished.includes(l.id)).flatMap(l => l.items)
}
export function isReady(course: Course, unit: number, finished: string[], game: GameId): boolean {
  const lessons = course.lessons.filter(l => l.unit === unit && finished.includes(l.id))
  return ENOUGH[game](lessons.flatMap(l => l.items), lessons.some(canType))
}
/** The number of the lesson that opens a game, or null when the unit never has enough for it. */
export function opensAfter(course: Course, unit: number, game: GameId): number | null {
  const ids = course.lessons.filter(l => l.unit === unit).map(l => l.id)
  const n = ids.findIndex((_, i) => isReady(course, unit, ids.slice(0, i + 1), game))
  return n < 0 ? null : n + 1
}

/** Goes round the list again when it is too short, never the same word twice running. */
function deal(items: Item[], count: number, rng: Rng): Item[] {
  const out: Item[] = []
  while (items.length && out.length < count) {
    const next = shuffle(items, rng)
    if (next.length > 1 && next[0] === out.at(-1)) next.push(next.shift()!)
    out.push(...next)
  }
  return out.slice(0, count)
}

export interface Hop { item: Item; pads: Item[] }
/** Three pads that sound different, the wrong ones as close to the right one as the words allow. */
export function hops(items: Item[], course: Course, rng: Rng, count = 12): Hop[] {
  const words = heardWords(items)
  return deal(words, count, rng).flatMap(item => {
    const pads = [item]
    for (const w of shuffle(words, rng).sort((a, b) => likeness(b.vi, item.vi) - likeness(a.vi, item.vi)))
      if (pads.length < 3 && !pads.some(p => sameSound(p.vi, w.vi, course.merged))) pads.push(w)
    return pads.length === 3 ? [{ item, pads: shuffle(pads, rng) }] : []
  })
}

/** Every tone comes up, in a shuffled order. */
export function lines(items: Item[], rng: Rng, count = 8): Item[] {
  const by = [...Map.groupBy(shuffle(oneSyllable(items), rng), toneOf).values()]
  const out: Item[] = []
  for (let n = 0; out.length < count && by.some(l => n < l.length); n++) for (const l of shuffle(by, rng)) if (l[n] && out.length < count) out.push(l[n])
  return out
}

export const boats = (items: Item[], rng: Rng, count = 10): Item[] =>
  shuffle(items.filter(i => i.kind === 'word'), rng).filter((i, k, all) => all.findIndex(o => gist(o.en) === gist(i.en)) === k).slice(0, count)
/** Another taught word with the same meaning is right too: ba and cha are both Dad. */
export const fitsBoat = (typed: string, boat: Item, items: Item[]): boolean =>
  checkAnswer(typed, boat.vi, boat.accept).ok || items.some(i => i.kind === 'word' && gist(i.en) === gist(boat.en) && checkAnswer(typed, i.vi, i.accept).ok)

export function tapes(items: Item[], rng: Rng, count = 10): Item[] {
  const half = Math.ceil(count / 2)
  return shuffle([...shuffle(said(items, 'em'), rng).slice(0, half), ...shuffle(said(items, 'parents'), rng).slice(0, half)], rng)
}
const CLUES = { em: ['em', 'anh', 'hả', 'ừ', 'vợ', 'chồng', 'nha'], parents: ['dạ', 'con', 'mẹ', 'cha', 'má', 'ba'] }
/** The words in a sentence that show who it is for. */
export const cluesIn = (i: Item): string[] => i.to === 'anyone' ? [] :
  [...new Set(i.vi.toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [])].filter(w => CLUES[i.to as 'em' | 'parents'].includes(w)).slice(0, 2)
