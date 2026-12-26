import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sameSound, spellingUnclear, splitSyllable } from '../src/shared/sounds.ts'
import { syllables } from '../src/shared/vi.ts'
import type { MergeRule } from '../src/shared/types.ts'

const split = (w: string) => splitSyllable(syllables(w)[0])
const tone: MergeRule = { part: 'tone', a: 'hỏi', b: 'ngã', after: [] }
const final: MergeRule = { part: 'final', a: 'n', b: 'ng', after: ['a'] }

test('splits tricky spellings', () => {
  assert.deepEqual(split('gì'), { initial: 'gi', vowel: 'i', final: '', tone: 'huyền' })
  assert.deepEqual(split('già'), { initial: 'gi', vowel: 'a', final: '', tone: 'huyền' })
  assert.deepEqual(split('nghỉ'), { initial: 'ngh', vowel: 'i', final: '', tone: 'hỏi' })
  assert.deepEqual(split('quá'), { initial: 'qu', vowel: 'a', final: '', tone: 'sắc' })
  assert.deepEqual(split('ăn'), { initial: '', vowel: 'ă', final: 'n', tone: 'ngang' })
  assert.deepEqual(split('được'), { initial: 'đ', vowel: 'ươ', final: 'c', tone: 'nặng' })
})
test('merged tones sound the same, others do not', () => {
  assert.equal(sameSound('mả', 'mã', [tone]), true)
  assert.equal(sameSound('má', 'mà', [tone]), false)
  assert.equal(sameSound('mả', 'mã', []), false)
})
test('a final merges only behind its listed vowels', () => {
  assert.equal(sameSound('lan', 'lang', [final]), true)
  assert.equal(sameSound('lon', 'long', [final]), false)
})
test('rules chain, in any order they are written', () => {
  const d: MergeRule[] = [{ part: 'initial', a: 'gi', b: 'd', after: [] }, { part: 'initial', a: 'gi', b: 'v', after: [] }]
  assert.equal(sameSound('dì', 'vì', d), true)
})
test('compares whole phrases', () => {
  assert.equal(sameSound('lan mả', 'lang mã', [tone, final]), true)
  assert.equal(sameSound('lan', 'lan mả', [tone]), false)
})
test('vowels can merge, everywhere or only before listed finals', () => {
  const v: MergeRule[] = [{ part: 'vowel', a: 'ay', b: 'ây', after: [] }, { part: 'vowel', a: 'o', b: 'ô', after: ['ng', 'c'] }]
  assert.equal(sameSound('mày', 'mầy', v), true)
  assert.equal(sameSound('ong', 'ông', v), true)
  assert.equal(sameSound('lo', 'lô', v), false)
})
test('a final still finds its vowel when the vowel merges too', () => {
  const r: MergeRule[] = [{ part: 'vowel', a: 'o', b: 'ô', after: ['ng'] }, { part: 'final', a: 'n', b: 'ng', after: ['ô'] }]
  assert.equal(sameSound('ôn', 'ong', r), true)
})
test('spelling is unclear when a vowel merges', () => {
  const v: MergeRule[] = [{ part: 'vowel', a: 'o', b: 'ô', after: ['ng'] }]
  assert.deepEqual([spellingUnclear('ông', v), spellingUnclear('cô', v)], [true, false])
})
