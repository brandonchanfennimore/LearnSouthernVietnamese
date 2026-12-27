import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import type { Course, MergeRule } from '../src/shared/types.ts'
import { checkCourse, contains, findAudio, inOrder } from './check-course.ts'
import { parseLesson, parseTable, splitSettings } from './parse-lesson.ts'

interface Options { content: string; audio: string; out: string; sample: boolean }
interface Result { problems: string[]; summary: string; noAudio: string[]; unchecked: number }

const files = (dir: string, pattern: string) => existsSync(dir) ? globSync(pattern, { cwd: dir }).sort() : []
const read = (path: string) => readFileSync(path, 'utf8').normalize('NFC')

export function build(o: Options): Result {
  const sources = files(join(o.content, 'sources'), '*.md').map(f => ({
    name: basename(f, '.md'), southern: splitSettings(read(join(o.content, 'sources', f)), f).settings.southern === 'yes',
  }))
  const table = (name: string) => parseTable(read(join(o.content, 'reference', name)), name)
  const merged = table('merged-sounds.md').map((r): MergeRule => {
    const plain = (s: string) => s === '-' ? '' : s
    if (!['tone', 'initial', 'vowel', 'final'].includes(r.part)) throw new Error(`merged-sounds.md: part is "${r.part}", expected tone, initial, vowel or final`)
    return { part: r.part as MergeRule['part'], a: plain(r.a), b: plain(r.b), after: r.after.split(';').map(s => s.trim()).filter(Boolean) }
  })
  const lessons = files(join(o.content, 'lessons'), '**/*.md').map(f => parseLesson(read(join(o.content, 'lessons', f)), f))
  const course: Course = { sample: o.sample, merged, lessons: inOrder(lessons) }
  const audioFiles = files(o.audio, '{family,clips,voice}/*.{m4a,mp3,wav}')

  const items = course.lessons.flatMap(l => l.items)
  const audio = (id: string) => o.sample ? 'sample.wav' : findAudio(id, audioFiles)
  for (const i of items) i.audio = audio(i.id)
  for (const l of course.lessons) for (const i of l.items)
    if (i.kind === 'word') i.example = l.items.find(s => s.kind === 'sentence' && contains(s.vi, i.vi))?.id

  const problems = checkCourse(course, {
    northern: table('southern-vs-northern.md').map(r => r.northern).filter(Boolean),
    sources: sources.map(s => s.name), southernSources: sources.filter(s => s.southern).map(s => s.name), audioFiles,
  })
  const result = {
    problems, summary: `Built ${lessons.length}${o.sample ? ' sample' : ''} lessons`,
    noAudio: items.filter(i => !i.audio).map(i => i.id), unchecked: items.filter(i => !i.checked).length,
  }
  if (problems.length) return result

  for (const q of course.lessons.flatMap(l => l.handmade)) if (q.type === 'real-talk') q.audio = audio(q.audio)!
  mkdirSync(dirname(o.out), { recursive: true })
  writeFileSync(o.out, JSON.stringify(course, null, 1))
  if (!o.sample) for (const unit of new Set(lessons.map(l => l.unit))) {
    const rows = course.lessons.filter(l => l.unit === unit).flatMap(l => l.items).filter(i => !i.checked)
    mkdirSync(join(o.content, 'review'), { recursive: true })
    writeFileSync(join(o.content, 'review', `unit-${unit}.md`), [
      `# Unit ${unit}: does this sound right?`, '', 'Is this how you would say it at home? Write yes, or how you would say it.', '',
      '| Vietnamese | English | Said to | Right? |', '|---|---|---|---|',
      ...rows.map(i => `| ${i.vi} | ${i.en} | ${i.to} |  |`), '',
    ].join('\n'))
  }
  return result
}

if (import.meta.main) {
  const sample = !files('content/lessons', '**/*.md').length
  try {
    const r = build({ content: sample ? 'tests/fixtures/content' : 'content', audio: 'public/audio', out: 'src/generated/course.json', sample })
    if (r.problems.length) {
      console.error(`Content has ${r.problems.length} problem(s). Nothing was built.\n` + r.problems.map(p => `  ${p}`).join('\n'))
      process.exit(1)
    }
    console.log(r.summary)
    console.log(`${r.noAudio.length} without a recording${r.noAudio.length ? ': ' + r.noAudio.join(', ') : ''}`)
    console.log(`${r.unchecked} not checked by a native speaker yet`)
  } catch (e) {
    console.error(`Nothing was built. ${(e as Error).message}`)
    process.exit(1)
  }
}
