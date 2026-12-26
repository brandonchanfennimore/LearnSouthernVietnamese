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

type Parts = ReturnType<typeof splitSyllable>
const PARTS = ['initial', 'vowel', 'final', 'tone'] as const
const applies = (r: MergeRule, p: Parts) => !r.after.length || r.after.includes(r.part === 'vowel' ? p.final : p.vowel)

/** Swaps one part at a time and keeps going until nothing new turns up, so rules chain in any order. */
function sounds(start: Parts, rules: MergeRule[]): string {
  const name = (p: Parts) => PARTS.map(k => p[k]).join('.')
  const seen = new Map([[name(start), start]])
  for (const p of seen.values())
    for (const r of rules) if (applies(r, p) && (p[r.part] === r.a || p[r.part] === r.b)) {
      const other = { ...p, [r.part]: p[r.part] === r.a ? r.b : r.a }
      seen.set(name(other), other)
    }
  return [...seen.keys()].sort()[0]
}

const keys = new WeakMap<MergeRule[], Map<string, string>>()
export function soundKey(text: string, rules: MergeRule[]): string {
  let known = keys.get(rules)
  if (!known) keys.set(rules, known = new Map())
  let key = known.get(text)
  if (key === undefined) known.set(text, key = syllables(text).map(s => sounds(splitSyllable(s), rules)).join(' '))
  return key
}

export const sameSound = (a: string, b: string, rules: MergeRule[]): boolean => soundKey(a, rules) === soundKey(b, rules)

/** True when some part of the text merges with another spelling, so hearing it cannot settle how to write it. */
export const spellingUnclear = (text: string, rules: MergeRule[]): boolean =>
  syllables(text).some(s => {
    const p = splitSyllable(s)
    return rules.some(r => [r.a, r.b].includes(p[r.part]) && applies(r, p))
  })
