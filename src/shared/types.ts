export type To = 'anyone' | 'em' | 'parents'

export interface Item {
  id: string; kind: 'word' | 'sentence'; lesson: string
  vi: string; en: string; say: string; to: To
  accept: string[]; sources: string[]; checked: boolean; decoys: string[]
  audio: string | null
  /** For a word: id of a sentence in the same lesson that uses it. */
  example?: string
}

export interface Reply { vi: string; ok: boolean; reaction: string; next: string | null }
export interface Turn { who: 'cha' | 'mẹ'; line: string; en: string; replies: Reply[] }

export type Handmade =
  | { type: 'real-talk'; id: string; audio: string; ask: string; options: string[]; answer: number; why: string }
  | { type: 'fix-it'; id: string; sentence: string; wrong: string; right: string; why: string }
  | { type: 'casual'; id: string; from: string; answer: string; accept: string[]; why: string }
  | { type: 'whos-here'; id: string; scene: string; options: { vi: string; why: string }[]; answer: number }
  | { type: 'dinner-table'; id: string; start: string; turns: Record<string, Turn> }

export interface Lesson {
  id: string; unit: number; order: number; title: string; names: string[]
  /** Opens the lesson with a set of tone questions. */
  drill?: 'tones'
  /** The teacher's first and last words. */
  hello?: string; bye?: string
  teach: { title: string; body: string }[]
  items: Item[]; handmade: Handmade[]; variants: { vi: string; note: string }[]
}

/** after: where the merger happens; empty means everywhere. Finals and tones list the vowels before them, vowels list the finals behind them. */
export interface MergeRule { part: 'tone' | 'initial' | 'vowel' | 'final'; a: string; b: string; after: string[] }

export interface Course { sample: boolean; merged: MergeRule[]; lessons: Lesson[] }
