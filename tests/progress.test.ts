import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dueItems, empty, finishBoss, finishLesson, finishPractice, isOpen, level, listenable, load, parseImport, save, type Progress } from '../src/game/progress.ts'
import type { Session } from '../src/game/session.ts'
import type { Boss } from '../src/game/boss.ts'
import { sampleCourse } from './helpers.ts'

const session = (clean: string[], missed: string[] = []): Session => ({ queue: [], tries: 0, phase: 'done', clean, missed, slipped: [] })
const boss = (phase: Boss['phase'], missed: string[] = []): Boss => ({ queue: [], hp: 0, hearts: 1, phase, missed })
function store(start: Record<string, string> = {}): Storage {
  const m = new Map(Object.entries(start))
  return { get length() { return m.size }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null,
    getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v) }, removeItem: k => { m.delete(k) } }
}
const broken = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('full') } } as unknown as Storage

test('a lesson gives 10 XP, 15 with nothing missed', () => {
  assert.equal(finishLesson(empty(), 'u1-l1', session(['u1-da'], ['u1-ba']), '2027-01-01').xp, 10)
  const p = finishLesson(empty(), 'u1-l1', session(['u1-da']), '2027-01-01')
  assert.equal(p.xp, 15)
  assert.deepEqual(p.lessons, ['u1-l1'])
  assert.deepEqual(finishLesson(p, 'u1-l1', session([]), '2027-01-01').lessons, ['u1-l1'])
})
test('strength follows clean and missed items only', () => {
  const p = finishLesson(empty(), 'u1-l1', session(['u1-da'], ['u1-ba']), '2027-01-01')
  assert.deepEqual(p.strength, { 'u1-da': { box: 1, due: '2027-01-02' }, 'u1-ba': { box: 1, due: '2027-01-01' } })
})
test('practice changes strength and streak but not XP', () => {
  const p = finishPractice(empty(), session(['u1-da']), '2027-01-01')
  assert.deepEqual([p.xp, p.streak.count, p.strength['u1-da'].box, p.lessons], [0, 1, 1, []])
})
test('streak counts calendar days', () => {
  const on = (p: Progress, d: string) => finishPractice(p, session([]), d)
  let p = on(empty(), '2026-12-31')
  assert.equal(p.streak.count, 1)
  assert.equal(on(p, '2026-12-31').streak.count, 1)
  p = on(p, '2027-01-01')
  assert.equal(p.streak.count, 2)
  assert.equal(on(p, '2027-01-03').streak.count, 1)
})
test('the first boss win gives 50 XP, later wins and losses none', () => {
  const won = finishBoss(empty(), 1, boss('won'), '2027-01-01')
  assert.deepEqual([won.xp, won.bosses], [50, [1]])
  assert.equal(finishBoss(won, 1, boss('won'), '2027-01-01').xp, 50)
  const lost = finishBoss(empty(), 1, boss('lost', ['u1-da']), '2027-01-01')
  assert.deepEqual([lost.xp, lost.bosses, lost.strength['u1-da'].box], [0, [], 1])
})
test('level', () => assert.deepEqual([0, 99, 100, 250].map(level), [1, 1, 2, 3]))
test('lessons open in order, then the boss, then the next unit', () => {
  const c = sampleCourse()
  c.lessons.push({ ...c.lessons[0], id: 'u2-l1', unit: 2, order: 1 })
  const p = empty()
  assert.equal(isOpen(p, c, { lesson: 'u1-l1' }), true)
  assert.equal(isOpen(p, c, { lesson: 'u1-l3' }), false)
  assert.equal(isOpen({ ...p, lessons: ['u1-l1'] }, c, { lesson: 'u1-l3' }), true)
  assert.equal(isOpen({ ...p, lessons: ['u1-l1'] }, c, { boss: 1 }), false)
  const all = { ...p, lessons: ['u1-l1', 'u1-l3'] }
  assert.equal(isOpen(all, c, { boss: 1 }), true)
  assert.equal(isOpen(all, c, { lesson: 'u2-l1' }), false)
  assert.equal(isOpen({ ...all, bosses: [1] }, c, { lesson: 'u2-l1' }), true)
  assert.equal(isOpen(p, c, { boss: 7 }), false)
})
test('due items skip ids that left the course, weakest first', () => {
  const p = { ...empty(), strength: { 'u1-gone': { box: 1, due: '2027-01-01' }, 'u1-ba': { box: 3, due: '2027-01-01' }, 'u1-da': { box: 1, due: '2027-01-01' }, 'u1-ma': { box: 1, due: '2027-02-01' } } }
  assert.deepEqual(dueItems(p, sampleCourse(), '2027-01-05'), ['u1-da', 'u1-ba'])
})
test('saves and loads', () => {
  const s = store(), p = finishLesson(empty(), 'u1-l1', session(['u1-da']), '2027-01-01')
  assert.equal(save(s, p), null)
  assert.deepEqual(load(s), { progress: p, warning: null })
})
test('sample lessons save under their own key', () => {
  const s = store()
  save(s, { ...empty(), xp: 5 }, true)
  assert.equal(load(s).progress.xp, 0)
  assert.equal(load(s, true).progress.xp, 5)
})
test('a damaged save is set aside, never lost', () => {
  const s = store({ 'idsv.v1': '{oops' }), r = load(s)
  assert.deepEqual(r.progress, empty())
  assert.match(r.warning!, /could not be read/)
  assert.equal(s.getItem('idsv.damaged'), '{oops')
})
test('blocked or full storage warns instead of crashing', () => {
  assert.match(load(broken).warning!, /not being saved/)
  assert.match(save(broken, empty())!, /not being saved/)
})
test('import refuses anything that is not a progress file', () => {
  const good = { ...empty(), xp: 20, strength: { 'u1-da': { box: 2, due: '2027-01-01' } } }
  assert.deepEqual(parseImport(JSON.stringify(good)), good)
  for (const bad of ['hello', 'null', '[]', '{}', JSON.stringify({ ...good, version: 2 }), JSON.stringify({ ...good, xp: -1 }), JSON.stringify({ ...good, xp: null }),
    JSON.stringify({ ...good, strength: [] }), JSON.stringify({ ...good, strength: { a: 1 } }), JSON.stringify({ ...good, strength: { a: { box: 99, due: 'x' } } }),
    JSON.stringify({ ...good, lessons: 'u1-l1' }), JSON.stringify({ ...good, bosses: ['1'] }), JSON.stringify({ ...good, streak: null })])
    assert.equal(parseImport(bad), null, bad)
})
test('hands-free listening holds only finished lessons and items with a recording', () => {
  const c = sampleCourse(), [first] = c.lessons
  assert.deepEqual(listenable(empty(), c), [])
  first.items[0].audio = null
  assert.deepEqual(listenable({ ...empty(), lessons: [first.id] }, c), first.items.slice(1))
})
