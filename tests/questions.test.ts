import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildBoss, buildLesson, buildPractice, possibleTypes, type Question } from '../src/game/questions.ts'
import { sameSound } from '../src/shared/sounds.ts'
import { checkAnswer } from '../src/shared/vi.ts'
import type { Course } from '../src/shared/types.ts'
import { sampleCourse, seeded, word } from './helpers.ts'

const group = (q: Question) => q.type.startsWith('blank') ? 'blank' : q.type
const LISTENING = ['tone-catch', 'sound-alikes', 'hear-it', 'dictation', 'say-back']
function every(course: Course, lesson: string, check: (q: Question[], seed: number) => void, due: string[] = []) {
  for (let s = 1; s <= 200; s++) check(buildLesson(course, lesson, due, seeded(s)), s)
}

for (const [id, minTypes] of [['u1-l1', 4], ['u1-l3', 6]] as const) {
  test(`${id}: length, coverage, variety and no repeats in a row`, () => {
    const c = sampleCourse()
    every(c, id, (qs, s) => {
      assert.ok(qs.length >= 13 && qs.length <= 17, `seed ${s}: ${qs.length} questions`)
      const used = new Set(qs.flatMap(q => q.itemIds))
      for (const i of c.lessons.find(l => l.id === id)!.items) assert.ok(used.has(i.id), `seed ${s}: ${i.id} never asked`)
      assert.ok(new Set(qs.map(group)).size >= minTypes, `seed ${s}`)
      qs.forEach((q, i) => assert.ok(!i || group(q) !== group(qs[i - 1]), `seed ${s}: ${q.type} twice in a row at ${i}`))
      assert.equal(new Set(qs.map(q => q.key)).size, qs.length, `seed ${s}: same question twice`)
    })
  })
}
test('a full lesson of 10 words and 8 sentences still fits', () => {
  const c = sampleCourse(), l = c.lessons[1]
  for (const [i, vi] of ['một', 'hai', 'bốn', 'năm'].entries()) l.items.push(word(l, `u1-n${i}`, vi))
  for (let i = 0; i < 5; i++) l.items.push({ ...word(l, `u1-s-x${i}`, 'Em đói rồi.'), kind: 'sentence', en: `sentence ${i}` })
  every(c, l.id, (qs, s) => {
    assert.ok(qs.length <= 17, `seed ${s}: ${qs.length}`)
    const used = new Set(qs.flatMap(q => q.itemIds))
    for (const i of l.items) assert.ok(used.has(i.id), `seed ${s}: ${i.id} never asked`)
  })
})
test('the first two lessons never ask for typing', () => {
  every(sampleCourse(), 'u1-l1', qs => {
    for (const q of qs) assert.ok(!['dictation', 'blank-type', 'type-it', 'casual', 'fix-it'].includes(q.type))
  })
})
test('an item without a recording is never a listening question', () => {
  const c = sampleCourse()
  for (const i of c.lessons[1].items) i.audio = null
  every(c, 'u1-l3', qs => { for (const q of qs) assert.ok(!LISTENING.includes(q.type), q.type) })
})
test('sound-alikes never offers two words that sound the same', () => {
  const c = sampleCourse()
  c.lessons[0].items.push(word(c.lessons[0], 'u1-ma-hoi', 'mả'), word(c.lessons[0], 'u1-ma-nga', 'mã'))
  let seen = 0
  every(c, 'u1-l1', qs => {
    for (const q of qs) if (q.type === 'sound-alikes') { seen++; assert.equal(sameSound(q.options![0], q.options![1], c.merged), false) }
  })
  assert.ok(seen > 50)
})
test('hear-it offers one right meaning, never a same-sounding word or a second name for Dad', () => {
  const c = sampleCourse(), l = c.lessons[0]
  l.items.push(word(l, 'u1-ma-hoi', 'mả'), word(l, 'u1-ma-nga', 'mã'), word(l, 'u1-x-ba', 'bá', { en: 'Dad' }), word(l, 'u1-x-cha', 'cha', { en: 'father' }))
  const all = c.lessons.flatMap(x => x.items), asked = new Set<string>()
  every(c, 'u1-l1', qs => {
    for (const q of qs) if (q.type === 'hear-it') {
      const id = q.itemIds[0]
      asked.add(id)
      assert.equal(q.options![q.answer!], all.find(i => i.id === id)!.en)
      assert.ok(q.options!.length >= 3)
      if (id === 'u1-ma-hoi') assert.ok(!q.options!.includes('meaning of mã'))
      assert.ok(!(q.options!.includes('Dad') && q.options!.includes('father')))
    }
  })
  assert.ok(asked.has('u1-ma-hoi') && asked.has('u1-x-cha') && asked.has('u1-x-ba'))
})
test('tone catch joins hỏi and ngã into one choice', () => {
  const c = sampleCourse()
  c.lessons[0].items.push(word(c.lessons[0], 'u1-ma-hoi', 'mả'))
  let seen = 0
  every(c, 'u1-l1', qs => {
    for (const q of qs) if (q.type === 'tone-catch') {
      assert.deepEqual(q.options, ['ngang', 'sắc', 'huyền', 'hỏi / ngã', 'nặng'])
      if (q.itemIds[0] === 'u1-ma-hoi') { seen++; assert.equal(q.options![q.answer!], 'hỏi / ngã') }
      if (q.itemIds[0] === 'u1-da') assert.equal(q.options![q.answer!], 'nặng')
    }
  })
  assert.ok(seen > 0)
})
test('dictation shows the meaning only when sound cannot settle the spelling', () => {
  const c = sampleCourse()
  c.lessons[1].items.push(word(c.lessons[1], 'u1-ma-hoi', 'mả'), word(c.lessons[1], 'u1-lan', 'lan'))
  const got: Record<string, string | undefined> = {}
  every(c, 'u1-l3', qs => { for (const q of qs) if (q.type === 'dictation') got[q.itemIds[0]] = q.meaning })
  assert.equal(got['u1-ma-hoi'], 'meaning of mả')
  assert.equal(got['u1-lan'], 'meaning of lan')
  assert.equal(got['u1-me'], undefined)
})
test('mixes in at most 3 due items, only from earlier lessons', () => {
  const c = sampleCourse()
  every(c, 'u1-l3', qs => {
    const old = new Set(qs.flatMap(q => q.itemIds).filter(id => c.lessons[0].items.some(i => i.id === id)))
    assert.equal(old.size, 3)
  }, ['u1-da', 'u1-ba', 'u1-ma', 'u1-com', 'u1-gone'])
  every(c, 'u1-l1', qs => {
    for (const id of qs.flatMap(q => q.itemIds)) assert.ok(c.lessons[0].items.some(i => i.id === id), id)
  }, ['u1-me', 'u1-em'])
})
test('choices hold no duplicate and only one right answer', () => {
  const c = sampleCourse()
  c.lessons[0].items.push(word(c.lessons[0], 'u1-hong', 'hông', { en: 'no (casual)' }))
  let seen = 0
  every(c, 'u1-l3', qs => {
    for (const q of qs) {
      if (q.options) assert.equal(new Set(q.options).size, q.options.length)
      if (q.type !== 'blank-pick') continue
      seen++
      const item = c.lessons.flatMap(l => l.items).find(i => i.id === q.itemIds[0])!
      const right = q.options!.filter(o => checkAnswer(q.prompt.replace('___', o), item.vi, item.accept).ok)
      assert.deepEqual(right, [q.options![q.answer!]])
    }
  })
  assert.ok(seen > 50)
})
test('typing from English accepts any taught word with that meaning', () => {
  const c = sampleCourse()
  let seen = 0
  every(c, 'u1-l3', qs => {
    for (const q of qs) if (q.type === 'type-it' && q.itemIds[0] === 'u1-me') { seen++; assert.deepEqual(q.accept, ['má']) }
  })
  assert.ok(seen > 0)
})
test('match pairs never share a meaning', () => {
  const c = sampleCourse()
  every(c, 'u1-l3', qs => {
    for (const q of qs) if (q.type === 'match') assert.equal(new Set(q.pairs!.map(p => p[1])).size, q.pairs!.length)
  }, ['u1-ma'])
})
test('tiles hold every word of the sentence', () => {
  every(sampleCourse(), 'u1-l3', qs => {
    for (const q of qs) if (q.type === 'tiles')
      for (const w of q.vi!.replace(/[.,?!]/g, '').split(' ')) assert.ok(q.tiles!.includes(w.toLowerCase()), `${w} missing`)
  })
})
test('a capital never gives away the first tile, but names keep theirs', () => {
  const c = sampleCourse(), l = c.lessons[1]
  l.names = ['Lan']
  l.items.push({ ...word(l, 'u1-s-lan', 'Lan ăn cơm chưa?'), kind: 'sentence' })
  const seen = new Set<string>()
  every(c, 'u1-l3', qs => { for (const q of qs) if (q.type === 'tiles') for (const t of q.tiles!) if (t !== t.toLowerCase()) seen.add(t) })
  assert.deepEqual([...seen], ['Lan'])
})
test('the boss asks 20 questions across the unit, grammar included', () => {
  const c = sampleCourse()
  for (let s = 1; s <= 200; s++) {
    const qs = buildBoss(c, 1, seeded(s)), ids = new Set(qs.flatMap(q => q.itemIds))
    assert.equal(qs.length, 20)
    for (const l of c.lessons) assert.ok(l.items.some(i => ids.has(i.id)))
    assert.ok(qs.filter(q => ['fix-it', 'blank-pick', 'blank-type', 'tiles'].includes(q.type)).length >= 4)
    assert.ok(qs.every(q => q.type !== 'say-back'))
    qs.forEach((q, i) => assert.ok(!i || group(q) !== group(qs[i - 1])))
  }
})
test('possibleTypes lists what a lesson can ask', () => {
  const c = sampleCourse()
  assert.deepEqual(possibleTypes(c, 'u1-l1').sort(), ['blank-pick', 'hear-it', 'match', 'say-back', 'sound-alikes', 'tiles', 'tone-catch'])
  for (const i of c.lessons[0].items) i.audio = null
  assert.deepEqual(possibleTypes(c, 'u1-l1').sort(), ['blank-pick', 'match', 'tiles'])
})
test('practice uses only the given items, at most 15 questions', () => {
  const c = sampleCourse(), all = c.lessons.flatMap(l => l.items.map(i => i.id)), few = ['u1-da', 'u1-me', 'u1-em']
  for (let s = 1; s <= 200; s++) {
    const qs = buildPractice(c, few, seeded(s))
    assert.deepEqual([...new Set(qs.flatMap(q => q.itemIds))].sort(), [...few].sort())
    assert.ok(qs.length >= 3)
    const many = buildPractice(c, [...all, 'u1-gone'], seeded(s))
    assert.ok(many.length > 0 && many.length <= 15)
    for (const q of [...qs, ...many]) if (['dictation', 'type-it', 'blank-type'].includes(q.type))
      assert.ok(c.lessons[1].items.some(i => i.id === q.itemIds[0]), 'typing for a lesson 1 item')
  }
  assert.deepEqual(buildPractice(c, [], seeded(1)), [])
  assert.deepEqual(buildPractice(c, ['u1-gone'], seeded(1)), [])
})
