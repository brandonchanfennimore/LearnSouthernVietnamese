import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkAnswer, shouldSubmit, syllables, toTelex } from '../src/shared/vi.ts'

test('ignores capitals, punctuation and spaces', () => {
  assert.deepEqual(checkAnswer('  mẹ ĂN  cơm chưa ', 'Mẹ ăn cơm chưa?'), { ok: true })
})
test('accepts both tone placements', () => assert.equal(checkAnswer('hoà', 'hòa').ok, true))
test('accepts decomposed Unicode', () => assert.equal(checkAnswer('mẹ'.normalize('NFD'), 'mẹ').ok, true))
test('splits base letters from the tone', () => {
  assert.deepEqual(syllables('Được, mẹ!'), [{ base: 'đươc', tone: 'nặng' }, { base: 'me', tone: 'nặng' }])
})
test('names the wrong tone', () => {
  assert.deepEqual(checkAnswer('mé ăn', 'mẹ ăn'), { ok: false, kind: 'tone', index: 0, expected: 'nặng', got: 'sắc' })
})
test('ơ for o is a letter mistake, not a tone', () => {
  assert.deepEqual(checkAnswer('com', 'cơm'), { ok: false, kind: 'letters', index: 0 })
})
test('missing word points at the gap', () => {
  assert.deepEqual(checkAnswer('mẹ cơm', 'mẹ ăn cơm'), { ok: false, kind: 'letters', index: 1 })
})
test('extra word is wrong', () => assert.equal(checkAnswer('mẹ ăn cơm', 'mẹ ăn').ok, false))
test('a letter mistake outranks an earlier tone mistake', () => {
  assert.deepEqual(checkAnswer('mé com', 'mẹ cơm'), { ok: false, kind: 'letters', index: 1 })
})
test('accepts a listed alternative', () => assert.equal(checkAnswer('hông', 'không', ['hông']).ok, true))
test('empty answer is wrong', () => assert.equal(checkAnswer('', 'mẹ').ok, false))
test('Enter while composing does not submit', () => {
  assert.equal(shouldSubmit({ key: 'Enter', isComposing: true, keyCode: 13 }), false)
  assert.equal(shouldSubmit({ key: 'Enter', isComposing: false, keyCode: 229 }), false)
  assert.equal(shouldSubmit({ key: 'a', isComposing: false, keyCode: 65 }), false)
  assert.equal(shouldSubmit({ key: 'Enter', isComposing: false, keyCode: 13 }), true)
})
test('telex', () => {
  assert.equal(toTelex('mẹ'), 'mej')
  assert.equal(toTelex('được'), 'dduwowcj')
  assert.equal(toTelex('không'), 'khoong')
  assert.equal(toTelex('Dạ, ăn'), 'daj, awn')
})
