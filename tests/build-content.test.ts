import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from '../scripts/build-content.ts'

function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'idsv-'))
  cpSync('tests/fixtures/content', join(dir, 'content'), { recursive: true })
  for (const k of ['voice', 'clips']) mkdirSync(join(dir, 'audio', k), { recursive: true })
  for (const id of ['da', 'ma', 'ma-but', 'com', 'an', 'chua', 'em', 'con', 'khong', 'doi']) writeFileSync(join(dir, `audio/voice/u1-${id}.mp3`), '')
  writeFileSync(join(dir, 'audio/clips/u1-s-em-doi.m4a'), '')
  return { content: join(dir, 'content'), audio: join(dir, 'audio'), out: join(dir, 'gen/course.json'), sample: false }
}

test('writes the course with recordings linked, and a review list of unchecked items', () => {
  const o = setup(), r = build(o)
  assert.deepEqual(r.problems, [])
  assert.equal(r.summary, 'Built 2 lessons')
  const c = JSON.parse(readFileSync(o.out, 'utf8'))
  assert.equal(c.lessons[0].items[0].audio, 'voice/u1-da.mp3')
  assert.equal(c.lessons[0].items[1].audio, null)
  assert.equal(c.lessons[1].handmade[0].audio, 'clips/u1-s-em-doi.m4a')
  assert.equal(c.merged.length, 3)
  for (const l of c.lessons) for (const i of l.items) if (i.example) {
    const s = l.items.find((x: { id: string }) => x.id === i.example)
    assert.ok(s.kind === 'sentence' && s.vi.toLowerCase().includes(i.vi.toLowerCase()), i.id)
  }
  assert.ok(c.lessons[0].items.some((i: { example?: string }) => i.example))
  assert.deepEqual(c.merged[1], { part: 'final', a: 'n', b: 'ng', after: ['a', 'ă'] })
  assert.ok(r.noAudio.includes('u1-ba') && !r.noAudio.includes('u1-da'))
  const review = readFileSync(join(o.content, 'review/unit-1.md'), 'utf8')
  assert.match(review, /\| dạ \| yes \(polite\) \| parents \|  \|/)
  assert.doesNotMatch(review, /\| ba \| father/)
})
test('problems leave the last good course alone', () => {
  const o = setup()
  build(o)
  const before = readFileSync(o.out, 'utf8')
  const f = join(o.content, 'lessons/u1/l1-sample-sounds.md')
  writeFileSync(f, readFileSync(f, 'utf8').replace('| cơm | rice', '| bát | rice'))
  const r = build(o)
  assert.ok(r.problems.includes('u1-l1 u1-com: "bát" is Northern'))
  assert.equal(readFileSync(o.out, 'utf8'), before)
})
test('a sample build beeps everywhere and writes no review list', () => {
  const o = { ...setup(), sample: true }, r = build(o)
  assert.equal(r.summary, 'Built 2 sample lessons')
  const c = JSON.parse(readFileSync(o.out, 'utf8'))
  assert.equal(c.lessons[0].items[1].audio, 'sample.wav')
  assert.equal(c.lessons[1].handmade[0].audio, 'sample.wav')
  assert.throws(() => readFileSync(join(o.content, 'review/unit-1.md')))
})
