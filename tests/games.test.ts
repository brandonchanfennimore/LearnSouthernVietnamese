import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cardsFor, cleanOf, noteOn, rate, startRound } from '../src/game/cards.ts'
import { boats, fitsBoat, hops, isReady, lines, opensAfter, tapes, toneOf } from '../src/game/games.ts'
import { empty, finishExtra, parseImport, setBest } from '../src/game/progress.ts'
import { teachSteps } from '../src/game/teach.ts'
import { readTone, SHAPES, type Point } from '../src/shared/pitch.ts'
import { sameSound } from '../src/shared/sounds.ts'
import { sampleCourse, seeded, word } from './helpers.ts'

const VI = ['ba', 'bà', 'má', 'mà', 'cá', 'nhà', 'ở', 'phở', 'Mỹ', 'dạ', 'mẹ', 'bánh mì']
function course() {
  const c = sampleCourse(), l = c.lessons[0]
  l.items = VI.map((vi, n) => word(l, `u1-t${n}`, vi))
  return c
}
test('hop: three pads, one of them right, none sounding like another', () => {
  const c = course()
  c.lessons[0].items.push(word(c.lessons[0], 'u1-x1', 'mả'), word(c.lessons[0], 'u1-x2', 'mã'))
  for (let s = 1; s <= 100; s++) {
    const all = hops(c.lessons[0].items, c, seeded(s))
    assert.equal(all.length, 12)
    all.forEach((h, n) => {
      assert.equal(h.pads.length, 3)
      assert.ok(h.pads.includes(h.item) && h.item !== all[n - 1]?.item)
      for (const a of h.pads) for (const b of h.pads) assert.ok(a === b || !sameSound(a.vi, b.vi, c.merged), `${a.vi} and ${b.vi}`)
    })
  }
})
test('voice line: every tone comes up, never the same word twice', () => {
  for (let s = 1; s <= 50; s++) {
    const all = lines(course().lessons[0].items, seeded(s))
    assert.deepEqual([all.length, new Set(all).size, new Set(all.map(toneOf)).size], [8, 8, 5])
  }
})
test('a drawn line is read as the tone it looks like, even when shaky, small or shifted', () => {
  const draw: Record<string, [number, number][]> = {
    ngang: [[0, 0], [1, 0]], sắc: [[0, 0], [.5, -2], [1, -10]], huyền: [[0, 0], [.5, 3], [1, 10]], hỏi: [[0, 0], [.35, 5], [1, -10]], nặng: [[0, 0], [.5, 5], [1, 0]],
  }
  const start = { ngang: 8, sắc: 13, huyền: 13, hỏi: 18, nặng: 18 }
  for (const s of SHAPES) for (let seed = 1; seed <= 60; seed++) {
    const rng = seeded(seed), shift = (rng() - .5) * 4, size = .8 + rng() * .5, bends = draw[s]
    const line = Array.from({ length: 30 }, (_, i): Point => {
      const t = i / 29, k = bends.findIndex((b, n) => n > 0 && t <= b[0]), [ax, ay] = bends[k - 1], [bx, by] = bends[k]
      return [5 + 36 * t, start[s] + shift + size * (ay + (by - ay) * (t - ax) / (bx - ax)) + (rng() - .5) * 1.5]
    })
    assert.equal(readTone(line), s, `${s}, seed ${seed}`)
  }
  assert.equal(readTone([[4, 8], [12, 8]]), null)
})
test('boats: no two with the same meaning, and a word with that meaning is right', () => {
  const c = course(), l = c.lessons[0], dad = word(l, 'u1-a', 'ba', { en: 'Dad' }), cha = word(l, 'u1-b', 'cha', { en: 'father' }), pool = [dad, cha, ...l.items.slice(2)]
  for (let s = 1; s <= 30; s++) assert.equal(boats(pool, seeded(s)).filter(i => [dad, cha].includes(i)).length <= 1, true)
  assert.ok(fitsBoat('cha', dad, pool) && fitsBoat('Ba', dad, pool))
  assert.ok(!fitsBoat('bà', dad, pool))
})
test('a game opens after the first lesson that gives it enough words, and typing waits for Telex', () => {
  const c = course()
  assert.equal(opensAfter(c, 1, 'hop'), 1)
  assert.equal(opensAfter(c, 1, 'boats'), 2)
  assert.equal(opensAfter(c, 1, 'tapes'), null)
  assert.equal(isReady(c, 1, [], 'hop'), false)
  assert.equal(isReady(c, 1, ['u1-l1'], 'hop'), true)
})
test('tapes: half for em and half for her parents', () => {
  const c = course(), l = c.lessons[0]
  const said = (to: 'em' | 'parents') => Array.from({ length: 7 }, (_, n) => ({ ...word(l, `u1-${to}${n}`, 'dạ', { to }), kind: 'sentence' as const }))
  const all = tapes([...said('em'), ...said('parents')], seeded(3))
  assert.equal(all.filter(i => i.to === 'em').length, 5)
  assert.equal(all.length, 10)
})
test('cards match the Anki decks: two for a word, one for a sentence', () => {
  const c = sampleCourse(), l = c.lessons[1], words = l.items.filter(i => i.kind === 'word').length
  assert.equal(cardsFor(l.items).length, words * 2 + (l.items.length - words))
  assert.match(noteOn(word(l, 'u1-z', 'dạ', { to: 'parents', say: 'yah' }), c), /^Sounds like: yah\. Said to her parents\. Not checked yet$/)
})
test('Again brings a card back and counts as a miss; a word is clean only when all its cards were', () => {
  const l = sampleCourse().lessons[0], [a, b] = [word(l, 'a', 'ba'), word(l, 'b', 'má')]
  let r = startRound(cardsFor([a, b]))
  r = rate(r, true)
  assert.deepEqual(cleanOf(r), [], 'the other side of a is still waiting')
  r = rate(r, true)
  assert.deepEqual(cleanOf(r), ['a'])
  r = rate(r, false)
  assert.equal(r.queue.length, 2)
  r = rate(rate(r, true), true)
  assert.deepEqual([r.queue.length, r.done, r.missed, cleanOf(r)], [0, 4, ['b'], ['a']])
})
test('replaying a game does not push words far into the future, but a miss always brings one back', () => {
  let p = finishExtra(empty(), ['a'], [], '2027-01-01')
  for (let n = 0; n < 5; n++) p = finishExtra(p, ['a'], [], '2027-01-01')
  assert.deepEqual(p.strength.a, { box: 1, due: '2027-01-02' })
  assert.deepEqual(finishExtra(p, [], ['a'], '2027-01-01').strength.a, { box: 1, due: '2027-01-01' })
})
test('the best score only goes up, and survives export and import', () => {
  const p = setBest(setBest(empty(), '1-hop', 9), '1-hop', 4)
  assert.equal(parseImport(JSON.stringify(p))?.best?.['1-hop'], 9)
  assert.ok(parseImport(JSON.stringify(empty())), 'an older save has no best scores')
  assert.equal(parseImport(JSON.stringify({ ...p, best: { x: 'lots' } })), null)
})
test('the teacher says hello, explains, says every word, and checks as he goes', () => {
  const c = course(), l = c.lessons[0], steps = teachSteps(c, l, seeded(2))
  assert.equal(steps[0].kind, 'hello')
  assert.deepEqual(steps.flatMap(s => s.kind === 'word' ? [s.item.vi] : []), VI)
  const checks = steps.flatMap(s => s.kind === 'check' ? [s] : [])
  assert.equal(checks.length, 4)
  for (const s of checks) assert.ok(s.options.includes(s.item) && s.options.length > 1)
  l.items.pop(); l.items.pop()
  assert.equal(teachSteps(c, l, seeded(2)).filter(s => s.kind === 'check').length, 3, 'ten words: three, three and four')
})

test('a lesson can put its words between the cards', () => {
  const c = course(), l = c.lessons[0], words = l.items.filter(i => i.kind === 'word').length
  l.teach = [{ title: 'One', body: '' }, { title: '[words]', body: '' }, { title: 'Two', body: '' }]
  const steps = teachSteps(c, l, seeded(2))
  assert.deepEqual(steps.slice(0, 6).map(s => s.kind), ['hello', 'card', 'word', 'word', 'word', 'check'])
  assert.deepEqual(steps[6], { kind: 'card', title: 'Two', body: '' })
  assert.equal(steps.filter(s => s.kind === 'word').length, words, 'words without a place still come at the end')
})
