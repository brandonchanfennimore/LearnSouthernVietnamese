import type { Course, Item } from '../shared/types.ts'
import type { Boss } from './boss.ts'
import { addDays, grade, type Strength } from './review.ts'
import type { Session } from './session.ts'

export interface Progress {
  version: 1; lessons: string[]; bosses: number[]; xp: number
  streak: { count: number; last: string }
  strength: Record<string, Strength>
  /** Best score in each game, by unit and game, such as "1-hop". */
  best?: Record<string, number>
}

export const empty = (): Progress => ({ version: 1, lessons: [], bosses: [], xp: 0, streak: { count: 0, last: '' }, strength: {} })
export const level = (xp: number): number => Math.floor(xp / 100) + 1

function played(p: Progress, clean: string[], missed: string[], day: string): Progress {
  const strength = { ...p.strength }
  for (const id of clean) strength[id] = grade(strength[id], true, day)
  for (const id of missed) strength[id] = grade(strength[id], false, day)
  const { last, count } = p.streak
  const streak = last === day ? p.streak : { count: last && addDays(last, 1) === day ? count + 1 : 1, last: day }
  return { ...p, strength, streak }
}

export function finishLesson(p: Progress, lessonId: string, s: Session, day: string): Progress {
  const perfect = !s.missed.length
  return { ...played(p, s.clean, s.missed, day), xp: p.xp + 10 + (perfect ? 5 : 0), lessons: [...new Set([...p.lessons, lessonId])] }
}

export const finishPractice = (p: Progress, s: Session, day: string): Progress => played(p, s.clean, s.missed, day)

/** Flashcards and games can be played over and over, so a right answer only counts for words that are new or due. A miss always counts. */
export function finishExtra(p: Progress, clean: string[], missed: string[], day: string): Progress {
  return played(p, clean.filter(id => !p.strength[id] || p.strength[id].due <= day), missed, day)
}
export const setBest = (p: Progress, game: string, score: number): Progress =>
  score > (p.best?.[game] ?? 0) ? { ...p, best: { ...p.best, [game]: score } } : p

export function finishBoss(p: Progress, unit: number, b: Boss, day: string): Progress {
  const after = played(p, [], b.missed, day)
  return b.phase === 'won' && !p.bosses.includes(unit) ? { ...after, xp: p.xp + 50, bosses: [...p.bosses, unit] } : after
}

export function isOpen(p: Progress, course: Course, target: { lesson: string } | { boss: number }): boolean {
  if ('boss' in target) {
    const inUnit = course.lessons.filter(l => l.unit === target.boss)
    return inUnit.length > 0 && inUnit.every(l => p.lessons.includes(l.id))
  }
  const at = course.lessons.findIndex(l => l.id === target.lesson)
  if (at <= 0) return at === 0
  const prev = course.lessons[at - 1]
  return prev.unit === course.lessons[at].unit ? p.lessons.includes(prev.id) : p.bosses.includes(prev.unit)
}

export function dueItems(p: Progress, course: Course, day: string): string[] {
  const live = new Set(course.lessons.flatMap(l => l.items.map(i => i.id)))
  return Object.entries(p.strength).filter(([id, s]) => live.has(id) && s.due <= day)
    .sort((a, b) => a[1].box - b[1].box || a[1].due.localeCompare(b[1].due)).map(([id]) => id)
}

/** What hands-free listening plays: everything with a recording from finished lessons. */
export const listenable = (p: Progress, course: Course): Item[] =>
  course.lessons.filter(l => p.lessons.includes(l.id)).flatMap(l => l.items).filter(i => i.audio)

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const isCount = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0
const isDay = (x: unknown) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x)

export function parseImport(text: string): Progress | null {
  let p: unknown
  try { p = JSON.parse(text) } catch { return null }
  if (!isObject(p) || p.version !== 1 || !isCount(p.xp)) return null
  if (!Array.isArray(p.lessons) || !p.lessons.every(l => typeof l === 'string')) return null
  if (!Array.isArray(p.bosses) || !p.bosses.every(isCount)) return null
  if (!isObject(p.streak) || !isCount(p.streak.count) || !(p.streak.last === '' || isDay(p.streak.last))) return null
  if (!isObject(p.strength) || !Object.values(p.strength).every(s => isObject(s) && isCount(s.box) && s.box <= 5 && isDay(s.due))) return null
  if (p.best !== undefined && !(isObject(p.best) && Object.values(p.best).every(isCount))) return null
  return p as unknown as Progress
}

const NOT_SAVED = 'Your progress is not being saved: this browser is blocking or out of storage. Export it from Settings before you close the page.'
const key = (sample: boolean) => sample ? 'idsv.sample' : 'idsv.v1'

/** Sample lessons share ids with the real ones, so they save separately. */
export function load(store: Storage, sample = false): { progress: Progress; warning: string | null } {
  try {
    const text = store.getItem(key(sample))
    if (text === null) return { progress: empty(), warning: null }
    const progress = parseImport(text)
    if (progress) return { progress, warning: null }
    store.setItem('idsv.damaged', text)
    return { progress: empty(), warning: 'Your saved progress could not be read, so this is a fresh start. The old save was kept in the browser under "idsv.damaged".' }
  } catch {
    return { progress: empty(), warning: NOT_SAVED }
  }
}

export function save(store: Storage, p: Progress, sample = false): string | null {
  try {
    store.setItem(key(sample), JSON.stringify(p))
    return null
  } catch {
    return NOT_SAVED
  }
}
