import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkCourse, findAudio } from '../scripts/check-course.ts'
import type { Course } from '../src/shared/types.ts'
import { sampleCourse, word } from './helpers.ts'

const ctx = { northern: ['bát', 'bố'], sources: ['sample-source', 'dictionary'], southernSources: ['sample-source'], audioFiles: ['clips/u1-s-em-doi.m4a'] }
function problems(change: (c: Course) => void) {
  const c = sampleCourse()
  change(c)
  return checkCourse(c, ctx)
}

test('a valid course has no problems', () => assert.deepEqual(problems(() => {}), []))
test('no Southern source', () => {
  assert.deepEqual(problems(c => { c.lessons[0].items[0].sources = [] }), ['u1-l1 u1-da: needs at least one Southern source'])
  assert.deepEqual(problems(c => { c.lessons[0].items[0].sources = ['dictionary'] }), ['u1-l1 u1-da: needs at least one Southern source'])
})
test('unknown source', () => {
  assert.deepEqual(problems(c => { c.lessons[0].items[0].sources.push('nope') }), ['u1-l1 u1-da: source "nope" does not exist in content/sources'])
})
test('duplicate id, across lessons and questions', () => {
  assert.deepEqual(problems(c => { c.lessons[1].items[0].id = 'u1-da' }), ['u1-l3 u1-da: id is used more than once'])
  assert.deepEqual(problems(c => { c.lessons[1].handmade[1].id = 'u1-da' }), ['u1-l3 u1-da: id is used more than once'])
})
test('badly formed id', () => {
  assert.deepEqual(problems(c => { c.lessons[0].items[0].id = 'u1-dạ' }), ['u1-l1 u1-dạ: id must look like u1-some-name'])
})
test('a Northern word as an item, an accepted answer or a right option', () => {
  assert.deepEqual(problems(c => { c.lessons[0].items.push(word(c.lessons[0], 'u1-bat', 'cái bát')) }), ['u1-l1 u1-bat: "bát" is Northern'])
  assert.deepEqual(problems(c => { c.lessons[0].items[1].accept = ['bố'] }), ['u1-l1 u1-ba: "bố" is Northern'])
  assert.deepEqual(problems(c => {
    c.lessons[0].items.push(word(c.lessons[0], 'u1-names', 'tên'))
    c.lessons[1].names = ['bố']
    const q = c.lessons[1].handmade[3]
    if (q.type === 'whos-here') q.options[1].vi = 'Bố ăn cơm chưa?'
  }), ['u1-l3 u1-q-who: "bố" is Northern'])
})
test('a Northern word may be a wrong option, and never matches inside another word', () => {
  assert.deepEqual(problems(c => {
    c.lessons[1].names = ['bố']
    const q = c.lessons[1].handmade[3]
    if (q.type === 'whos-here') q.options[0].vi = 'Bố ăn cơm chưa?'
  }), [])
  assert.deepEqual(problems(c => { c.lessons[0].items.push(word(c.lessons[0], 'u1-bon', 'bốn')) }), [])
})
test('a real-talk question whose audio does not exist', () => {
  assert.deepEqual(problems(c => {
    const q = c.lessons[1].handmade[0]
    if (q.type === 'real-talk') q.audio = 'u1-nothing'
  }), ['u1-l3 u1-q-hungry: recording "u1-nothing" does not exist'])
})
test('a sentence with a word not taught yet', () => {
  assert.deepEqual(problems(c => { c.lessons[0].items.at(-1)!.vi = 'Mẹ ăn cơm chưa?' }), ['u1-l1 u1-s-ma-an: "mẹ" has not been taught yet'])
  assert.deepEqual(problems(c => { c.lessons[0].items.at(-1)!.vi = 'Mẹ ăn cơm chưa?'; c.lessons[0].names = ['Mẹ'] }), [])
})
test('words of several syllables count as one taught word', () => {
  assert.deepEqual(problems(c => {
    c.lessons[0].items.unshift(word(c.lessons[0], 'u1-an-com', 'ăn sáng'))
    c.lessons[0].items.at(-1)!.vi = 'Má ăn sáng chưa?'
  }), [])
  assert.deepEqual(problems(c => {
    c.lessons[0].items.unshift(word(c.lessons[0], 'u1-an-com', 'ăn sáng'))
    c.lessons[0].items.at(-1)!.vi = 'Má sáng chưa?'
  }), ['u1-l1 u1-s-ma-an: "sáng" has not been taught yet'])
})
test('handwritten questions are checked for untaught words too', () => {
  assert.deepEqual(problems(c => {
    const q = c.lessons[1].handmade[2]
    if (q.type === 'casual') q.answer = 'Em đói hông nè?'
  }), ['u1-l3 u1-q-casual: "nè" has not been taught yet'])
})
test('more than 10 words in a lesson', () => {
  assert.deepEqual(problems(c => {
    for (const [i, vi] of ['một', 'hai', 'ba ba', 'bốn'].entries()) c.lessons[0].items.push(word(c.lessons[0], `u1-n${i}`, vi))
  }), ['u1-l1: teaches 11 words, the most is 10'])
})
test('findAudio prefers family, then clips, then voice', () => {
  const files = ['voice/u1-da.mp3', 'clips/u1-da.m4a', 'family/u1-da.wav', 'clips/u1-dax.m4a']
  assert.equal(findAudio('u1-da', files), 'family/u1-da.wav')
  assert.equal(findAudio('u1-da', files.slice(0, 2)), 'clips/u1-da.m4a')
  assert.equal(findAudio('u1-d', files), null)
})
test('a lesson that cannot be varied enough', () => {
  assert.deepEqual(problems(c => { c.lessons.pop(); for (const i of c.lessons[0].items) i.audio = null; c.lessons[0].items.pop() }),
    ['u1-l1: only 1 question types possible, needs 4', 'u1-l1: only enough material for 1 questions, needs 13'])
})
test('too many sentences to fit in one lesson', () => {
  assert.deepEqual(problems(c => {
    const s = c.lessons[1].items.at(-1)!
    for (let i = 0; i < 6; i++) c.lessons[1].items.push({ ...s, id: `u1-s-x${i}`, en: `sentence ${i}` })
  }), ['u1-l3: has 9 sentences, the most is 8'])
})
