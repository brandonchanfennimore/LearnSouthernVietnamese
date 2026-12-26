import { readFileSync } from 'node:fs'
import { parseLesson } from '../scripts/parse-lesson.ts'
import type { Course, Item, Lesson } from '../src/shared/types.ts'

const dir = 'tests/fixtures/content/lessons/u1/'

/** The sample lessons as a fresh course, with a recording on every item. */
export function sampleCourse(): Course {
  const lessons = ['l1-sample-sounds.md', 'l3-sample-dinner.md'].map(f => parseLesson(readFileSync(dir + f, 'utf8'), f))
  for (const l of lessons) for (const i of l.items) i.audio = 'sample.wav'
  return {
    sample: false, lessons,
    merged: [
      { part: 'tone', a: 'hỏi', b: 'ngã', after: [] },
      { part: 'final', a: 'n', b: 'ng', after: ['a', 'ă'] },
    ],
  }
}
export const word = (lesson: Lesson, id: string, vi: string, more: Partial<Item> = {}): Item => ({
  id, kind: 'word', lesson: lesson.id, vi, en: `meaning of ${vi}`, say: '', to: 'anyone', accept: [],
  sources: ['sample-source'], checked: false, decoys: [], audio: 'sample.wav', ...more,
})
/** Small seeded random numbers, so a failing run can be repeated. */
export function seeded(seed: number): () => number {
  let s = seed * 7919 + 1
  return () => { s = (s * 48271) % 2147483647; return s / 2147483647 }
}
