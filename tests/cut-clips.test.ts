import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { cut, planClips, volume } from '../scripts/cut-clips.ts'

const link = 'https://www.youtube.com/watch?v=abc'
const sources = {
  good: { link, approved: true }, short: { link: 'https://youtu.be/abc', approved: true }, waiting: { link, approved: false },
  other: { link: 'https://example.com/a', approved: true }, fake: { link: 'https://www.youtube.com.evil.test/a', approved: true }, http: { link: 'http://www.youtube.com/a', approved: true },
}
const plan = (...rows: string[]) => planClips(['id,source,start,end', ...rows, ''].join('\n'), sources)

test('times can be seconds or minutes and seconds', () => {
  assert.deepEqual(plan('u1-da,good,83.2,84', 'u1-s-em-doi,short,1:23.2,1:25'), {
    jobs: [{ id: 'u1-da', source: 'good', link, start: 83.2, end: 84 }, { id: 'u1-s-em-doi', source: 'short', link: 'https://youtu.be/abc', start: 83.2, end: 85 }], problems: [],
  })
})
for (const [name, row, problem] of [
  ['unapproved source', 'u1-da,waiting,1,2', 'line 2: "waiting" has not been approved by the owner'],
  ['unknown source', 'u1-da,nope,1,2', 'line 2: no source file called "nope"'],
  ['bad id', '../da,good,1,2', 'line 2: "../da" is not an item id'],
  ['end before start', 'u1-da,good,5,4', 'line 2: the clip ends before it starts'],
  ['too long', 'u1-da,good,1,16.5', 'line 2: the clip is longer than 15 seconds'],
  ['bad time', 'u1-da,good,one,2', 'line 2: "one" is not a time'],
  ['bad seconds', 'u1-da,good,1:75,2:00', 'line 2: "1:75" is not a time'],
  ['another site', 'u1-da,other,1,2', 'line 2: "other" does not link to YouTube'],
  ['a lookalike site', 'u1-da,fake,1,2', 'line 2: "fake" does not link to YouTube'],
  ['no https', 'u1-da,http,1,2', 'line 2: "http" does not link to YouTube'],
  ['missing column', 'u1-da,good,1', 'line 2: expected id,source,start,end'],
] as const) test(`${name} gives a problem and no job`, () => assert.deepEqual(plan(row), { jobs: [], problems: [problem] }))
test('the same id twice', () => assert.deepEqual(plan('u1-da,good,1,2', 'u1-da,good,3,4').problems, ['line 3: u1-da is already on line 2']))
test('an empty list is fine', () => assert.deepEqual(plan(), { jobs: [], problems: [] }))
test('cuts the right length and evens out a quiet recording', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'idsv-')), from = join(dir, 'in.wav'), to = join(dir, 'out.m4a')
  execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=duration=5', '-af', 'volume=-25dB', from])
  await cut(from, 1, 2.5, to)
  const seconds = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', to]))
  assert.ok(Math.abs(seconds - 1.5) < 0.1, `${seconds}s`)
  assert.ok(Math.abs((await volume(to)).mean - -20) < 1.5)
})
test('a stereo recording ends up as loud as a mono one', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'idsv-')), from = join(dir, 'in.opus'), to = join(dir, 'out.m4a')
  execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=duration=3', '-af', 'volume=-5dB', '-ac', '2', '-c:a', 'libopus', from])
  await cut(from, 1, 2, to)
  const { mean } = await volume(to)
  assert.ok(Math.abs(mean - -20) < 1.5, `${mean} dB`)
})
