import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseLesson, parseTable } from '../scripts/parse-lesson.ts'

const dir = 'tests/fixtures/content/lessons/u1/'
const l1 = readFileSync(dir + 'l1-sample-sounds.md', 'utf8')
const l3 = readFileSync(dir + 'l3-sample-dinner.md', 'utf8')

test('parses settings, cards, words, sentences, questions and variants', () => {
  const a = parseLesson(l1, 'l1.md'), b = parseLesson(l3, 'l3.md')
  assert.deepEqual([a.id, a.unit, a.order, a.title, a.names], ['u1-l1', 1, 1, 'Sample sounds', []])
  assert.equal(a.teach.length, 2)
  assert.equal(a.teach[0].title, 'Sample card one')
  assert.equal(a.teach[0].body, 'This is placeholder text. The real lesson replaces it.')
  assert.equal(a.items.filter(i => i.kind === 'word').length, 7)
  assert.deepEqual(a.items.at(-1), {
    id: 'u1-s-ma-an', kind: 'sentence', lesson: 'u1-l1', vi: 'Má ăn cơm chưa?', en: 'Have you eaten yet, Mom?',
    say: '', to: 'parents', accept: [], sources: ['sample-source'], checked: false, decoys: ['mà', 'ba'], audio: null,
  })
  assert.equal(a.items[1].checked, true)
  assert.deepEqual(a.variants, [{ vi: 'mẹ', note: 'Another word for mother' }])
  assert.deepEqual(a.handmade, [])
  assert.deepEqual(b.handmade.map(h => h.type), ['real-talk', 'fix-it', 'casual', 'whos-here', 'dinner-table'])
  assert.deepEqual(b.items.find(i => i.id === 'u1-khong')!.accept, ['hông'])
})
test('text is stored composed', () => {
  assert.equal(parseLesson(l1.normalize('NFD'), 'l1.md').items[0].vi, 'dạ'.normalize('NFC'))
})
test('reports file and line for a row with a missing cell', () => {
  const line = l1.split('\n').findIndex(l => l.startsWith('| u1-ba')) + 1
  assert.throws(() => parseLesson(l1.replace('| ba | father |', '| ba | |'), 'l1.md'), new RegExp(`^Error: l1\\.md:${line} .*english`))
})
test('reports a row with too few columns', () => {
  assert.throws(() => parseLesson(l1.replace('| ba | father |', '| ba |'), 'l1.md'), /l1\.md:\d+ .*7 cells.*8/)
})
test('rejects an unknown listener, question type or missing question field', () => {
  assert.throws(() => parseLesson(l1.replace('| yah, low and short | parents |', '| yah | boss |'), 'l1.md'), /l1\.md:\d+ .*boss/)
  assert.throws(() => parseLesson(l3.replace('type: casual', 'type: casul'), 'l3.md'), /l3\.md:\d+ .*casul/)
  assert.throws(() => parseLesson(l3.replace('  right: con\n', ''), 'l3.md'), /l3\.md:\d+ .*u1-q-fix-em.*right/)
})
test('rejects a dinner table that leads nowhere', () => {
  assert.throws(() => parseLesson(l3.replaceAll('next: more', 'next: mroe'), 'l3.md'), /u1-q-dinner.*mroe/)
})
test('a file without settings says so', () => assert.throws(() => parseLesson('## Teach', 'x.md'), /x\.md:1 .*settings/))
test('parseTable keys rows by header and keeps escaped pipes', () => {
  assert.deepEqual(parseTable('| A | B |\n|---|---|\n| 1 | x \\| y |'), [{ a: '1', b: 'x | y' }])
})
