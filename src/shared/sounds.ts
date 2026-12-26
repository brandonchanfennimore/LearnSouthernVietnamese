import { syllables, type Syllable, type Tone } from './vi.ts'
import type { MergeRule } from './types.ts'

const INITIALS = ['ngh', 'ng', 'nh', 'gh', 'kh', 'ph', 'th', 'tr', 'ch', 'qu', 'b', 'c', 'd', 'đ', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'x']
const FINALS = ['ng', 'nh', 'ch', 'c', 'm', 'n', 'p', 't']

export function splitSyllable(s: Syllable): { initial: string; vowel: string; final: string; tone: Tone } {
  // In gì the i is also the vowel; in già it only spells the first sound.
  const gi = /^gi./.test(s.base) && !FINALS.includes(s.base.slice(2))
  const initial = s.base.startsWith('gi') ? 'gi' : INITIALS.find(i => s.base.startsWith(i)) ?? ''
  let rest = initial === 'gi' && !gi ? s.base.slice(1) : s.base.slice(initial.length)
  const final = FINALS.find(f => rest.endsWith(f) && rest.length > f.length) ?? ''
  if (final) rest = rest.slice(0, -final.length)
  return { initial, vowel: rest, final, tone: s.tone }
}

/** Every spelling reachable through the rules, so chained rules work in any order. */
function group(value: string, rules: MergeRule[]): string {
  const seen = new Set([value])
  for (const v of seen)
    for (const r of rules) {
      if (r.a === v) seen.add(r.b)
      if (r.b === v) seen.add(r.a)
    }
  return [...seen].sort()[0]
}

export function soundKey(text: string, rules: MergeRule[]): string {
  return syllables(text).map(s => {
    const p = splitSyllable(s)
    const at = (part: MergeRule['part']) => rules.filter(r => r.part === part && (!r.after.length || r.after.includes(p.vowel)))
    return [group(p.initial, at('initial')), p.vowel, group(p.final, at('final')), group(p.tone, at('tone'))].join('.')
  }).join(' ')
}

export const sameSound = (a: string, b: string, rules: MergeRule[]): boolean => soundKey(a, rules) === soundKey(b, rules)

/** True when some part of the text merges with another spelling, so hearing it cannot settle how to write it. */
export const spellingUnclear = (text: string, rules: MergeRule[]): boolean =>
  syllables(text).some(s => {
    const p = splitSyllable(s)
    return rules.some(r => [r.a, r.b].includes(p[r.part]) && (!r.after.length || r.after.includes(p.vowel)))
  })
