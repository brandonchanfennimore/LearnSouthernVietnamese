import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hintFor, noteFor } from '../src/ui/play.ts'
import { checkAnswer } from '../src/shared/vi.ts'
import type { Question } from '../src/game/questions.ts'

const q = (vi: string): Question => ({ key: 'k', type: 'type-it', itemIds: [], prompt: '', audio: null, vi })
const note = (typed: string, vi: string, same = false) => noteFor(checkAnswer(typed, vi), q(vi), same)

test('a tone mistake names both tones', () => {
  assert.equal(note('Mé ơi', 'Mẹ ơi!'), 'Check the tone on “mẹ”: it needs nặng, you typed sắc.')
})
test('a letter mistake names the word only', () => assert.equal(note('ăn com', 'Ăn cơm.'), 'Check the word “cơm”.'))
test('spellings that sound the same say so', () => {
  assert.equal(note('mã', 'mả', true), 'Check the tone on “mả”: it needs hỏi, you typed ngã. Many Southerners say these the same way.')
})
test('a right answer needs no note', () => assert.equal(note('mẹ', 'mẹ'), ''))

test('the first hint never writes out the answer', () => {
  const hint = (typed: string, vi: string) => hintFor(checkAnswer(typed, vi), q(vi), false)
  assert.equal(hint('ma', 'là'), 'Check the letters. It starts with “l”.')
  assert.equal(hint('la', 'là'), 'The letters are right. Check the tone mark.')
  assert.equal(hint('ăn com', 'Ăn cơm.'), 'Check word 2 of 2.')
  assert.equal(hint('Mé ơi', 'Mẹ ơi!'), 'The letters are right. Check the tone mark on word 1 of 2.')
})
