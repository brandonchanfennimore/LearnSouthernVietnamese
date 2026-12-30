import { sameSound } from '../shared/sounds.ts'
import type { Course, Item, Lesson } from '../shared/types.ts'
import { shuffle } from './questions.ts'

export type Step =
  | { kind: 'hello' }
  | { kind: 'card'; title: string; body: string }
  | { kind: 'word'; item: Item; n: number; of: number }
  | { kind: 'check'; item: Item; options: Item[] }

/** A card with this title is a place in the lesson: the next group of words comes here. */
const WORDS_HERE = '[words]'

/** What the teacher does before the questions: says hello, explains, says each new word and checks your ear every three words. Words come after the cards unless a lesson says where they go. */
export function teachSteps(course: Course, lesson: Lesson, rng: () => number): Step[] {
  const words = lesson.items.filter(i => i.kind === 'word'), groups: Step[][] = []
  for (let at = 0; at < words.length;) {
    // A group of four at the end, so no word is left alone.
    const size = words.length - at === 4 ? 4 : 3, group = words.slice(at, at + size), steps: Step[] = []
    group.forEach((item, k) => steps.push({ kind: 'word', item, n: at + k + 1, of: words.length }))
    const options = group.filter((i, k) => i.audio && !group.slice(0, k).some(o => sameSound(o.vi, i.vi, course.merged)))
    if (options.length > 1) steps.push({ kind: 'check', item: shuffle(options, rng)[0], options })
    groups.push(steps)
    at += size
  }
  const cards = lesson.teach.flatMap((c): Step[] => c.title === WORDS_HERE ? groups.shift() ?? [] : [{ kind: 'card', ...c }])
  return [{ kind: 'hello' }, ...cards, ...groups.flat()]
}
