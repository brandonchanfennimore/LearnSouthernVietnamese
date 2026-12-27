import assert from 'node:assert/strict'
import { test } from 'node:test'
import { effect, effectLeft, setEffects } from '../src/ui/sfx.ts'

test('effects play when on, and hold recordings back until they end', () => {
  let started = 0
  const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {} }
  const node = () => ({ frequency: param, gain: param, connect: (to: unknown) => to, start() { started++ }, stop() {} })
  Object.assign(globalThis, { AudioContext: class { state = 'running'; currentTime = 0; destination = {}; createOscillator = node; createGain = node } })

  setEffects(false)
  effect('good')
  assert.equal(started, 0)
  assert.equal(effectLeft(), 0)

  setEffects(true)
  effect('good')
  assert.equal(started, 2)
  assert.ok(effectLeft() > 200 && effectLeft() <= 280)
})
