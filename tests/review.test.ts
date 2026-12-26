import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays, grade, today } from '../src/game/review.ts'

test('right moves up one box and waits longer', () => {
  let s = grade(undefined, true, '2026-12-30')
  assert.deepEqual(s, { box: 1, due: '2026-12-31' })
  const dues = [s.due]
  for (let i = 0; i < 5; i++) { s = grade(s, true, '2027-01-01'); dues.push(s.due) }
  assert.deepEqual(dues, ['2026-12-31', '2027-01-04', '2027-01-08', '2027-01-15', '2027-01-31', '2027-01-31'])
  assert.equal(s.box, 5)
})
test('wrong goes back to box 1, due today', () => {
  assert.deepEqual(grade({ box: 4, due: '2027-02-01' }, false, '2027-01-01'), { box: 1, due: '2027-01-01' })
})
test('days are counted on the calendar, across clock changes', () => {
  assert.equal(addDays('2027-03-13', 1), '2027-03-14')
  assert.equal(addDays('2027-03-14', 1), '2027-03-15')
  assert.equal(today(new Date(2027, 0, 5, 23, 59)), '2027-01-05')
})
