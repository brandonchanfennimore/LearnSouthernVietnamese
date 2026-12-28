import { sameSound } from '../shared/sounds.ts'
import type { Course, Item, Lesson } from '../shared/types.ts'
import { shuffle } from './questions.ts'

export type Step =
  | { kind: 'hello' }
  | { kind: 'card'; title: string; body: string }
  | { kind: 'word'; item: Item; n: number; of: number }
  | { kind: 'check'; item: Item; options: Item[] }

/** What the teacher does before the questions: says hello, explains, then says each new word and checks your ear every three words. */
export function teachSteps(course: Course, lesson: Lesson, rng: () => number): Step[] {
  const words = lesson.items.filter(i => i.kind === 'word')
  const steps: Step[] = [{ kind: 'hello' }, ...lesson.teach.map(c => ({ kind: 'card' as const, ...c }))]
  for (let at = 0; at < words.length;) {
    // A group of four at the end, so no word is left alone.
    const size = words.length - at === 4 ? 4 : 3, group = words.slice(at, at + size)
    group.forEach((item, k) => steps.push({ kind: 'word', item, n: at + k + 1, of: words.length }))
    const options = group.filter((i, k) => i.audio && !group.slice(0, k).some(o => sameSound(o.vi, i.vi, course.merged)))
    if (options.length > 1) steps.push({ kind: 'check', item: shuffle(options, rng)[0], options })
    at += size
  }
  return steps
}
