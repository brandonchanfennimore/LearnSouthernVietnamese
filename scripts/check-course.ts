import type { Course, Handmade, Lesson } from '../src/shared/types.ts'
import { syllables } from '../src/shared/vi.ts'
import { buildLesson, DRILL_LENGTH, groupOf, minTypes, possibleTypes, toneDrill } from '../src/game/questions.ts'

export interface CheckContext { northern: string[]; sources: string[]; southernSources: string[]; audioFiles: string[] }

const words = (text: string) => syllables(text).map(s => `${s.base}/${s.tone}`)
const spoken = (text: string) => text.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []

/** Files look like "clips/u1-da.m4a". Best kind of recording first. */
export function findAudio(id: string, files: string[]): string | null {
  for (const kind of ['family', 'clips', 'voice']) {
    const hit = files.find(f => f.startsWith(`${kind}/${id}.`))
    if (hit) return hit
  }
  return null
}

export const contains = (text: string, part: string) => ` ${words(text).join(' ')} `.includes(` ${words(part).join(' ')} `)

/** The first word that no known word covers, or null. */
function untaught(text: string, known: string[][]): string | null {
  const all = words(text)
  let furthest = 0
  const covers = (i: number): boolean => {
    furthest = Math.max(furthest, i)
    return i === all.length || known.some(k => k.length && k.every((w, j) => all[i + j] === w) && covers(i + k.length))
  }
  return covers(0) ? null : spoken(text)[furthest]
}

/** Vietnamese in a handwritten question: all of it, and the parts taught as correct. */
function vietnamese(q: Handmade): { all: string[]; right: string[] } {
  switch (q.type) {
    case 'real-talk': return { all: [], right: [] }
    case 'fix-it': return { all: [q.sentence, q.right], right: [q.right] }
    case 'casual': return { all: [q.from, q.answer, ...q.accept], right: [q.answer, ...q.accept] }
    case 'whos-here': return { all: q.options.map(o => o.vi), right: [q.options[q.answer].vi] }
    case 'dinner-table': {
      const turns = Object.values(q.turns), replies = turns.flatMap(t => t.replies)
      return { all: [...turns.map(t => t.line), ...replies.map(r => r.vi)], right: [...turns.map(t => t.line), ...replies.filter(r => r.ok).map(r => r.vi)] }
    }
  }
}

export const inOrder = (lessons: Lesson[]): Lesson[] => [...lessons].sort((a, b) => a.unit - b.unit || a.order - b.order)

export function checkCourse(course: Course, ctx: CheckContext): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  const known: string[][] = []

  for (const lesson of inOrder(course.lessons)) {
    const say = (id: string, problem: string) => out.push(`${lesson.id} ${id}: ${problem}`)
    const checkId = (id: string) => {
      if (!/^u\d+-[a-z0-9-]+$/.test(id)) say(id, 'id must look like u1-some-name')
      if (seen.has(id)) say(id, 'id is used more than once')
      seen.add(id)
    }
    const northern = (id: string, texts: string[]) => {
      const hit = ctx.northern.find(n => texts.some(t => contains(t, n)))
      if (hit) say(id, `"${hit}" is Northern`)
    }
    const taught = (id: string, texts: string[]) => {
      for (const t of texts) {
        const w = untaught(t, [...known, ...lesson.names.map(words)])
        if (w) return say(id, `"${w}" has not been taught yet`)
      }
    }

    checkId(lesson.id)
    const newWords = lesson.items.filter(i => i.kind === 'word')
    if (newWords.length > 10) out.push(`${lesson.id}: teaches ${newWords.length} words, the most is 10`)
    const sentences = lesson.items.length - newWords.length
    if (sentences > 8) out.push(`${lesson.id}: has ${sentences} sentences, the most is 8`)
    for (const i of newWords) known.push(...[i.vi, ...i.accept].map(words))

    for (const i of lesson.items) {
      checkId(i.id)
      if (!i.sources.some(s => ctx.southernSources.includes(s))) say(i.id, 'needs at least one Southern source')
      for (const s of i.sources) if (!ctx.sources.includes(s)) say(i.id, `source "${s}" does not exist in content/sources`)
      northern(i.id, [i.vi, ...i.accept])
      if (i.kind === 'sentence') taught(i.id, [i.vi, ...i.accept, ...i.decoys])
    }
    for (const q of lesson.handmade) {
      checkId(q.id)
      if (q.type === 'real-talk' && !course.sample && !findAudio(q.audio, ctx.audioFiles)) say(q.id, `recording "${q.audio}" does not exist`)
      const vi = vietnamese(q)
      northern(q.id, vi.right)
      taught(q.id, vi.all)
    }
    const types = new Set(possibleTypes(course, lesson.id).map(groupOf)).size
    if (types < minTypes(lesson)) out.push(`${lesson.id}: only ${types} question types possible, needs ${minTypes(lesson)}`)
    if (lesson.drill && toneDrill(course, lesson, () => 0.5).length < DRILL_LENGTH) out.push(`${lesson.id}: the tone drill needs a recorded one-syllable word for each tone, and two sets of words that differ only by tone`)
    const count = buildLesson(course, lesson.id, [], () => 0.5).length
    if (count < 13) out.push(`${lesson.id}: only enough material for ${count} questions, needs 13`)
  }
  return out
}
