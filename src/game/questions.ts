import { sameSound, spellingUnclear, splitSyllable } from '../shared/sounds.ts'
import type { Course, Handmade, Item, Lesson } from '../shared/types.ts'
import { checkAnswer, syllables, type Syllable } from '../shared/vi.ts'

export type QType = 'tone-catch' | 'tone-pair' | 'sound-alikes' | 'hear-it' | 'dictation' | 'real-talk' | 'tiles' | 'blank-pick' | 'blank-type'
  | 'type-it' | 'match' | 'fix-it' | 'casual' | 'whos-here' | 'dinner-table' | 'say-back'

export interface Question {
  key: string; type: QType; itemIds: string[]
  prompt: string; audio: string | null
  options?: string[]; answer?: number
  vi?: string; accept?: string[]; meaning?: string
  tiles?: string[]; pairs?: [string, string][]; made?: Handmade
}
type Rng = () => number
interface Context { course: Course; vocab: Item[]; known: Item[]; typing: boolean; rng: Rng; not?: QType[]; mayType?(i: Item): boolean }

/** Picking and typing a missing word are the same kind of question to the player. */
export const groupOf = (t: QType): string => t === 'blank-pick' || t === 'blank-type' ? 'blank' : t
/** Lower comes earlier: recognise first, produce later. */
const STAGE: Record<QType, number> = {
  match: 0, 'tone-catch': 0, 'tone-pair': 1, 'sound-alikes': 0, 'hear-it': 1, 'blank-pick': 1, 'say-back': 1, tiles: 1, 'real-talk': 2, 'whos-here': 2,
  dictation: 2, 'fix-it': 2, 'blank-type': 3, 'type-it': 3, casual: 3, 'dinner-table': 4,
}
const TYPED: QType[] = ['dictation', 'blank-type', 'type-it', 'casual', 'fix-it']
const TONE_CHOICES = ['ngang', 'sắc', 'huyền', 'hỏi / ngã', 'nặng']
/** Hỏi and ngã are one choice, because they are one tone in the South. */
const heard = (s: Syllable) => TONE_CHOICES.find(t => t.split(' / ').includes(s.tone))!

export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const bare = (w: string) => w.replace(/[^\p{L}\p{M}\p{N}]/gu, '')
const same = (a: string, b: string) => checkAnswer(a, b).ok
/** Dad and Father are different words in Vietnamese, but as answers to "what does it mean" they are the same. */
export const gist = (en: string) => en.toLowerCase().replace(/\bmom\b/g, 'mother').replace(/\bdad\b/g, 'father')
const before = (a: Lesson, b: Lesson) => a.unit < b.unit || (a.unit === b.unit && a.order < b.order)

export function likeness(a: string, b: string): number {
  const x = syllables(a), y = syllables(b)
  if (x.length !== y.length) return 0
  return x.reduce((n, s, i) => {
    const p = splitSyllable(s), q = splitSyllable(y[i])
    return n + Number(p.initial === q.initial) + 2 * Number(p.vowel === q.vowel) + Number(p.final === q.final && p.final !== '')
  }, 0)
}

const toneCatch = (i: Item, key: string, options: string[]): Question => ({
  key, type: 'tone-catch', itemIds: [i.id], prompt: 'Which tone do you hear?', audio: i.audio, options,
  answer: options.indexOf(heard(syllables(i.vi)[0])), vi: i.vi, meaning: i.en,
})

type Maker = (i: Item, c: Context) => Question | null
const MAKERS: Partial<Record<QType, Maker>> = {
  'tone-catch': i => {
    const s = syllables(i.vi)
    if (i.kind !== 'word' || !i.audio || s.length !== 1) return null
    return toneCatch(i, `tone-catch:${i.id}`, TONE_CHOICES)
  },
  'tone-pair': (i, c) => {
    const s = syllables(i.vi)
    if (!c.typing || i.kind !== 'word' || !i.audio || s.length !== 2) return null
    const [a, b] = s.map(heard), not = (t: string) => shuffle(TONE_CHOICES.filter(x => x !== t), c.rng)
    // Two wrong answers miss the second word and one misses the first, or the other way round.
    const first = not(a).map(x => [x, b]), second = not(b).map(x => [a, x])
    const wrong = c.rng() < .5 ? [first[0], first[1], second[0]] : [first[0], second[0], second[1]]
    const right = [a, b].join(' + '), options = shuffle([right, ...wrong.map(w => w.join(' + '))], c.rng)
    return { key: `tone-pair:${i.id}`, type: 'tone-pair', itemIds: [i.id], prompt: 'Which two tones do you hear?', audio: i.audio, options, answer: options.indexOf(right), vi: i.vi, meaning: i.en }
  },
  'sound-alikes': (i, c) => {
    if (i.kind !== 'word' || !i.audio) return null
    const others = shuffle(c.vocab.filter(o => !sameSound(o.vi, i.vi, c.course.merged) && likeness(o.vi, i.vi) > 0), c.rng)
      .sort((a, b) => likeness(b.vi, i.vi) - likeness(a.vi, i.vi))
    if (!others.length) return null
    const options = shuffle([i.vi, others[0].vi], c.rng)
    return { key: `sound-alikes:${i.id}`, type: 'sound-alikes', itemIds: [i.id], prompt: 'Which one did you hear?', audio: i.audio, options, answer: options.indexOf(i.vi), vi: i.vi, meaning: i.en }
  },
  'hear-it': (i, c) => {
    if (!i.audio) return null
    const names = [i.vi, ...i.accept]
    const others = shuffle(c.known.filter(o => o.kind === i.kind && !sameSound(o.vi, i.vi, c.course.merged) && ![o.vi, ...o.accept].some(v => names.some(n => same(v, n)))), c.rng)
      .filter((o, n, all) => gist(o.en) !== gist(i.en) && all.findIndex(x => gist(x.en) === gist(o.en)) === n).slice(0, 3)
    if (others.length < 2) return null
    const options = shuffle([i, ...others], c.rng).map(o => o.en)
    return { key: `hear-it:${i.id}`, type: 'hear-it', itemIds: [i.id], prompt: 'What does it mean?', audio: i.audio, options, answer: options.indexOf(i.en), vi: i.vi, meaning: i.en }
  },
  dictation: (i, c) => i.audio ? {
    key: `dictation:${i.id}`, type: 'dictation', itemIds: [i.id], prompt: 'Type what you hear', audio: i.audio, vi: i.vi, accept: i.accept,
    meaning: spellingUnclear(i.vi, c.course.merged) ? i.en : undefined,
  } : null,
  tiles: (i, c) => {
    const words = i.vi.split(/\s+/).map(bare).filter(Boolean)
    if (i.kind !== 'sentence' || words.length < 3) return null
    const names = c.course.lessons.flatMap(l => l.names)
    const extra = i.decoys.filter(d => !words.some(w => same(w, d))).slice(0, 2)
    return { key: `tiles:${i.id}`, type: 'tiles', itemIds: [i.id], prompt: i.en, audio: null, vi: i.vi, accept: i.accept, tiles: shuffle([...words.map(w => names.includes(w) ? w : w.toLowerCase()), ...extra], c.rng) }
  },
  'blank-pick': (i, c) => {
    const b = blank(i, c.rng)
    if (!b) return null
    const meaning = c.vocab.find(v => same(v.vi, b.word))?.en
    const wrong = (w: string) => !checkAnswer(b.prompt.replace('___', w), i.vi, i.accept).ok
      && !c.vocab.some(v => same(v.vi, w) && (v.en === meaning || v.accept.some(a => same(a, b.word))))
      && !c.vocab.some(v => same(v.vi, b.word) && v.accept.some(a => same(a, w)))
    const others = [...i.decoys, ...shuffle(c.vocab.filter(v => !v.vi.includes(' ')).map(v => v.vi), c.rng)]
      .filter((w, n, all) => wrong(w) && all.findIndex(x => same(x, w)) === n).slice(0, 2)
    if (others.length < 2) return null
    const options = shuffle([b.word, ...others], c.rng)
    return { key: `blank:${i.id}:${b.at}`, type: 'blank-pick', itemIds: [i.id], prompt: b.prompt, audio: null, options, answer: options.indexOf(b.word), vi: i.vi, meaning: i.en }
  },
  'blank-type': (i, c) => {
    const b = blank(i, c.rng)
    if (!b) return null
    const accept = i.accept.map(a => a.split(/\s+/).map(bare)).filter(a => a.length === b.words.length && a.every((w, n) => n === b.at || same(w, b.words[n]))).map(a => a[b.at])
    return { key: `blank:${i.id}:${b.at}`, type: 'blank-type', itemIds: [i.id], prompt: b.prompt, audio: null, vi: b.word, accept, meaning: i.en }
  },
  'type-it': (i, c) => {
    const twins = i.kind === 'word' ? c.vocab.filter(v => v.id !== i.id && v.en === i.en).flatMap(v => [v.vi, ...v.accept]) : []
    return { key: `type-it:${i.id}`, type: 'type-it', itemIds: [i.id], prompt: i.en, audio: null, vi: i.vi, accept: [...i.accept, ...twins] }
  },
  'say-back': i => i.audio ? { key: `say-back:${i.id}`, type: 'say-back', itemIds: [i.id], prompt: i.vi, audio: i.audio, vi: i.vi, meaning: i.en } : null,
}

function blank(i: Item, rng: Rng) {
  const parts = i.vi.split(/\s+/), words = parts.map(bare)
  if (i.kind !== 'sentence' || words.length < 2) return null
  const at = Math.floor(rng() * words.length)
  return { at, words, word: words[at].toLowerCase(), prompt: parts.map((p, n) => n === at ? p.replace(words[at], '___') : p).join(' ') }
}

function fromHandmade(q: Handmade, c: Context): Question {
  const base = { key: `made:${q.id}`, type: q.type, itemIds: [] as string[], audio: null, made: q }
  const pick = (options: string[], answer: number) => {
    const mixed = shuffle(options, c.rng)
    return { options: mixed, answer: mixed.indexOf(options[answer]) }
  }
  switch (q.type) {
    case 'real-talk': return { ...base, prompt: q.ask, audio: q.audio, ...pick(q.options, q.answer) }
    case 'whos-here': return { ...base, prompt: q.scene, ...pick(q.options.map(o => o.vi), q.answer) }
    case 'casual': return { ...base, prompt: q.from, vi: q.answer, accept: q.accept }
    case 'fix-it': return { ...base, prompt: q.sentence, vi: q.right, itemIds: c.vocab.filter(v => same(v.vi, q.right)).map(v => v.id) }
    case 'dinner-table': return { ...base, prompt: 'Choose what you say at dinner with her parents' }
  }
}

function makeMatch(words: Item[], rng: Rng): Question | null {
  const picked = words.filter((w, n) => words.findIndex(x => x.en === w.en || same(x.vi, w.vi)) === n).slice(0, 5)
  if (picked.length < 3) return null
  return {
    key: `match:${picked.map(p => p.id).sort().join('+')}`, type: 'match', itemIds: picked.map(p => p.id),
    prompt: 'Match each word to its meaning', audio: null, pairs: shuffle(picked, rng).map(p => [p.vi, p.en]),
  }
}

const makersFor = (c: Context, i?: Item) => (Object.entries(MAKERS) as [QType, Maker][])
  .filter(([t]) => !c.not?.includes(t) && (!TYPED.includes(t) || (c.typing && (!i || !c.mayType || c.mayType(i)))))

/** Fills a set: match first, then handwritten, then whatever each item still needs, then variety up to the target. */
function fill(c: Context, items: Item[], made: Handmade[], target: number, max: number): Question[] {
  const out: Question[] = []
  const uses = new Map<string, number>(), seen = new Set<string>()
  const add = (q: Question) => {
    out.push(q)
    for (const k of [q.key, ...q.itemIds]) seen.add(k)
    for (const k of [groupOf(q.type), ...q.itemIds]) uses.set(k, (uses.get(k) ?? 0) + 1)
  }
  const words = shuffle(items.filter(i => i.kind === 'word'), c.rng)
  const rounds = items.length > 11 ? 2 : 1, half = Math.ceil(words.length / rounds)
  for (let r = 0; r < rounds; r++) {
    const m = makeMatch(words.slice(r * half, (r + 1) * half), c.rng)
    if (m) add(m)
  }
  const uncovered = () => items.filter(i => !seen.has(i.id))
  const room = max - out.length - uncovered().length
  for (const q of shuffle(made.filter(m => !c.not?.includes(m.type) && (c.typing || !TYPED.includes(m.type))), c.rng).slice(0, Math.max(0, room))) add(fromHandmade(q, c))

  // Rank first, then make only until one works: making a question is the slow part.
  const best = (from: Item[]): Question | null => {
    const ranked = from.flatMap(i => makersFor(c, i).map(([type, make]) => (
      { i, make, rank: 10 * (uses.get(groupOf(type)) ?? 0) + 3 * (uses.get(i.id) ?? 0) + c.rng() }
    ))).sort((a, b) => a.rank - b.rank)
    for (const { i, make } of ranked) {
      const q = make(i, c)
      if (q && !seen.has(q.key)) return q
    }
    return null
  }
  while (out.length < max && uncovered().length) {
    const q = best(uncovered())
    if (!q) break
    add(q)
  }
  while (out.length < target) {
    const q = best(items)
    if (!q) break
    add(q)
  }
  return out
}

/** Easier types first, never the same type twice in a row. Anything that cannot be placed is dropped. */
function arrange(questions: Question[], rng: Rng): Question[] {
  const left = questions.map(q => ({ q, group: groupOf(q.type), rank: STAGE[q.type] + rng() * 2 })).sort((a, b) => a.rank - b.rank)
  const out: Question[] = []
  let last = ''
  while (left.length) {
    const count = (g: string) => left.filter(x => x.group === g).length
    const crowded = left.find(x => x.group !== last && count(x.group) * 2 > left.length)
    const next = crowded ?? left.find(x => x.group !== last)
    if (!next) break
    left.splice(left.indexOf(next), 1)
    out.push(next.q)
    last = next.group
  }
  return out
}

function contextFor(course: Course, lesson: Lesson, rng: Rng): Context {
  const known = course.lessons.filter(l => l === lesson || before(l, lesson)).flatMap(l => l.items)
  return { course, rng, typing: canType(lesson), known, vocab: known.filter(i => i.kind === 'word') }
}
/** Typing starts with the Telex lesson, unit 1 lesson 3. */
export const canType = (l: Lesson): boolean => l.unit > 1 || l.order >= 3

const find = (course: Course, id: string) => {
  const l = course.lessons.find(x => x.id === id)
  if (!l) throw new Error(`No lesson ${id}`)
  return l
}

/** A lesson with no new words, such as the typing one, practises earlier words instead. */
const borrowed = (course: Course, lesson: Lesson): Item[] => lesson.items.some(i => i.kind === 'word') ? []
  : course.lessons.filter(l => before(l, lesson)).flatMap(l => l.items).filter(i => i.kind === 'word')

export function possibleTypes(course: Course, lessonId: string): QType[] {
  const lesson = find(course, lessonId), c = contextFor(course, lesson, () => 0.5)
  const items = [...lesson.items, ...borrowed(course, lesson)]
  const types = new Set<QType>(makersFor(c).filter(([, make]) => items.some(i => make(i, c))).map(([t]) => t))
  if (makeMatch(items.filter(i => i.kind === 'word'), c.rng)) types.add('match')
  for (const q of lesson.handmade) if (c.typing || !TYPED.includes(q.type)) types.add(q.type)
  return [...types]
}

export const minTypes = (l: Lesson): number => canType(l) ? 6 : 4

/** Easy to hard. Hỏi and nặng both dip, so they come last. */
const CONTRASTS = [['sắc', 'huyền'], ['ngang', 'huyền'], ['ngang', 'sắc'], ['hỏi / ngã', 'nặng']]
export const DRILL_LENGTH = CONTRASTS.length + TONE_CHOICES.length + 2

/** Two tones at a time, then all five, then words that differ only by tone. In order, so it is allowed to repeat a type. */
export function toneDrill(course: Course, lesson: Lesson, rng: Rng): Question[] {
  const words = contextFor(course, lesson, rng).vocab.filter(i => i.audio && syllables(i.vi).length === 1)
  const tone = (i: Item) => heard(syllables(i.vi)[0]), used = new Map<string, number>()
  /** The word with this tone that the drill has used least. */
  const pick = (t: string) => {
    const i = shuffle(words.filter(w => tone(w) === t), rng).sort((a, b) => (used.get(a.id) ?? 0) - (used.get(b.id) ?? 0))[0]
    if (i) used.set(i.id, (used.get(i.id) ?? 0) + 1)
    return i
  }
  const ask = (t: string, stage: string, options: string[]) => {
    const i = pick(t)
    return i ? [toneCatch(i, `${stage}:${i.id}`, options)] : []
  }
  const sets = [...Map.groupBy(words, i => syllables(i.vi)[0].base).values()].filter(set => new Set(set.map(tone)).size > 1)
  return [
    ...CONTRASTS.flatMap((two, n) => ask(shuffle(two, rng)[0], `tone-two-${n}`, two)),
    ...shuffle(TONE_CHOICES, rng).flatMap(t => ask(t, 'tone-five', TONE_CHOICES)),
    ...shuffle(sets, rng).slice(0, 2).map((set): Question => {
      const i = shuffle(set, rng)[0], options = shuffle([i, ...set.filter(o => tone(o) !== tone(i))].map(o => o.vi), rng)
      return { key: `tone-words:${i.id}`, type: 'sound-alikes', itemIds: [i.id], prompt: 'Which one did you hear?', audio: i.audio, options, answer: options.indexOf(i.vi), vi: i.vi, meaning: i.en }
    }),
  ]
}

/** Two-word tones for a typing lesson: its own words first, then earlier ones. */
function tonePairs(c: Context, lesson: Lesson): Question[] {
  const from = shuffle(c.vocab, c.rng).sort((a, b) => Number(b.lesson === lesson.id) - Number(a.lesson === lesson.id))
  return from.map(i => MAKERS['tone-pair']!(i, c)).filter(q => !!q).slice(0, 2)
}

export function buildLesson(course: Course, lessonId: string, due: string[], rng: Rng): Question[] {
  const lesson = find(course, lessonId), c = contextFor(course, lesson, rng)
  const earlier = course.lessons.filter(l => before(l, lesson)).flatMap(l => l.items)
  const review = due.map(id => earlier.find(i => i.id === id)).filter(i => !!i).slice(0, 3)
  const old = shuffle(borrowed(course, lesson).filter(i => !review.includes(i)), rng).slice(0, 6)
  const items = [...lesson.items, ...review, ...old]
  if (lesson.drill) return [...toneDrill(course, lesson, rng), ...arrange(fill({ ...c, not: ['tone-catch'] }, items, lesson.handmade, 12, 14), rng)]
  const pairs = tonePairs(c, lesson)
  return arrange([...pairs, ...fill({ ...c, not: ['tone-pair'] }, items, lesson.handmade, 15 - pairs.length, 17)], rng)
}

export function buildBoss(course: Course, unit: number, rng: Rng): Question[] {
  const lessons = course.lessons.filter(l => l.unit === unit)
  const last = lessons.reduce((a, b) => before(a, b) ? b : a)
  // Rating your own voice cannot win a fight.
  const c: Context = { ...contextFor(course, last, rng), typing: true, not: ['say-back'] }
  const items = lessons.flatMap(l => l.items)
  const grammar = shuffle(items.filter(i => i.kind === 'sentence'), rng)
  const out: Question[] = [], keys = new Set<string>()
  const add = (q: Question | null) => { if (q && !keys.has(q.key) && out.length < 20) { keys.add(q.key); out.push(q) } }
  for (const [n, i] of grammar.slice(0, 6).entries()) add(MAKERS[(['tiles', 'blank-type', 'blank-pick'] as const)[n % 3]]!(i, c))
  // One from each lesson in turn, so the last lessons get their share of the 20.
  const sets = lessons.map(l => shuffle(fill(c, shuffle(l.items, rng).slice(0, 4), shuffle(l.handmade, rng).slice(0, 2), 0, 6), rng))
  for (let n = 0; n < 6; n++) for (const set of sets) add(set[n] ?? null)
  for (let tries = 0; out.length < 20 && tries < 20; tries++)
    for (const q of shuffle(fill(c, shuffle(items, rng).slice(0, 6), [], 10, 12), rng)) add(q)
  return arrange(out, rng)
}

/** Review of single items. An item from a lesson without typing is not typed here either. */
export function buildPractice(course: Course, itemIds: string[], rng: Rng): Question[] {
  const lessons = course.lessons.filter(l => l.items.some(i => itemIds.includes(i.id)))
  if (!lessons.length) return []
  const items = itemIds.map(id => lessons.flatMap(l => l.items).find(i => i.id === id)).filter(i => !!i).slice(0, 15)
  const last = lessons.reduce((a, b) => before(a, b) ? b : a)
  const typed = new Set(lessons.filter(canType).map(l => l.id))
  return arrange(fill({ ...contextFor(course, last, rng), mayType: i => typed.has(i.lesson) }, items, [], Math.min(15, items.length * 2), 15), rng)
}
