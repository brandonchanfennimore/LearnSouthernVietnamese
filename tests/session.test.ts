import { test } from 'node:test'
import assert from 'node:assert/strict'
import { answer, next, skip, startSession } from '../src/game/session.ts'
import type { Question } from '../src/game/questions.ts'

const q = (key: string): Question => ({ key, type: 'type-it', itemIds: [`u1-${key}`], prompt: '', audio: null })
const two = () => startSession([q('a'), q('b')])

test('right answers walk through to the end', () => {
  const s = answer(answer(two(), true), true)
  assert.equal(s.phase, 'done')
  assert.deepEqual(s.clean, ['u1-a', 'u1-b'])
})
test('a missed question returns at the end until it is right', () => {
  let s = answer(two(), false)
  assert.equal(s.phase, 'retry')
  s = answer(s, false)
  assert.equal(s.phase, 'reveal')
  assert.equal(s.queue[0].key, 'a')
  s = next(s)
  assert.deepEqual(s.queue.map(x => x.key), ['b', 'a'])
  assert.equal(s.phase, 'ask')
  s = next(answer(answer(answer(s, true), false), false))
  assert.equal(s.phase, 'ask')
  s = answer(s, true)
  assert.equal(s.phase, 'done')
  assert.deepEqual(s.missed, ['u1-a'])
  assert.deepEqual(s.clean, ['u1-b'])
})
test('right on the retry moves on without counting as clean or missed', () => {
  const s = answer(answer(two(), false), true)
  assert.deepEqual([s.phase, s.queue[0].key, s.clean, s.missed], ['ask', 'b', [], []])
})
test('an item answered right first and missed later is not clean', () => {
  let s = startSession([q('a'), { ...q('a'), key: 'a2' }])
  s = next(answer(answer(answer(s, true), false), false))
  assert.deepEqual([s.clean, s.missed], [[], ['u1-a']])
})
test('an item needing a retry in one question is not clean from another', () => {
  let s = startSession([{ ...q('a'), key: 'a1' }, { ...q('a'), key: 'a2' }])
  s = answer(answer(answer(s, false), true), true)
  assert.deepEqual([s.phase, s.clean, s.missed], ['done', [], []])
})
test('skip moves on with no penalty and never repeats', () => {
  const s = skip(two())
  assert.deepEqual([s.queue.map(x => x.key), s.missed, s.clean, s.phase], [['b'], [], [], 'ask'])
  assert.equal(skip(s).phase, 'done')
})
test('answers outside a question change nothing', () => {
  const s = answer(answer(two(), false), false)
  assert.equal(answer(s, true), s)
  assert.equal(next(two()).phase, 'ask')
})
test('no questions means done', () => assert.equal(startSession([]).phase, 'done'))
