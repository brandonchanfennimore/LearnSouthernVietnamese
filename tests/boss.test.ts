import { test } from 'node:test'
import assert from 'node:assert/strict'
import { answerBoss, nextBoss, skipBoss, startBoss, type Boss } from '../src/game/boss.ts'
import type { Question } from '../src/game/questions.ts'

const qs = (n: number): Question[] => Array.from({ length: n }, (_, i) => ({ key: `${i}`, type: 'type-it', itemIds: [`u1-${i}`], prompt: '', audio: null }))
const wrong = (b: Boss) => nextBoss(answerBoss(b, false))

test('starts with one health per question and 5 hearts', () => {
  const b = startBoss(qs(20))
  assert.deepEqual([b.hp, b.hearts, b.phase], [20, 5, 'ask'])
})
test('a right answer hits, a wrong one costs a heart with no retry', () => {
  let b = answerBoss(startBoss(qs(3)), true)
  assert.deepEqual([b.hp, b.hearts, b.phase, b.queue.length], [2, 5, 'ask', 2])
  b = answerBoss(b, false)
  assert.deepEqual([b.hp, b.hearts, b.phase, b.missed], [2, 4, 'reveal', ['u1-1']])
})
test('five wrong answers lose, after the answer has been shown', () => {
  let b = startBoss(qs(20))
  for (let i = 0; i < 4; i++) b = wrong(b)
  assert.equal(b.phase, 'ask')
  b = answerBoss(b, false)
  assert.equal(b.phase, 'reveal')
  assert.equal(nextBoss(b).phase, 'lost')
})
test('reaching the end with hearts left wins', () => {
  assert.equal(skipBoss(answerBoss(wrong(startBoss(qs(3))), true)).phase, 'won')
  assert.equal(wrong(answerBoss(startBoss(qs(2)), true)).phase, 'won')
})
