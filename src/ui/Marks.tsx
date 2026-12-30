import { useSyncExternalStore, type CSSProperties } from 'react'
import { pitchPath, shapeOf } from '../shared/pitch.ts'
import { syllables } from '../shared/vi.ts'
import { course } from './course.ts'
import { Icon } from './Icon.tsx'
import { Listen } from './Listen.tsx'
import { nowPlaying, play, watchSpeaking } from './play.ts'

/** What the voice does over one word. Ngã is drawn as hỏi, because they are one tone in the South. */
export const ToneShape = ({ tone, chart = false, drawn }: { tone: string; chart?: boolean; drawn?: CSSProperties }) => (
  <svg width={chart ? 96 : 48} height={chart ? 52 : 26} viewBox="0 0 48 26" aria-hidden="true">
    {chart && <path d="M0 3H48M0 13H48M0 23H48" stroke="var(--line)" />}
    {drawn && <path d={pitchPath(shapeOf(tone))} fill="none" stroke="currentColor" strokeWidth={chart ? 3 : 4} opacity=".3" />}
    <path d={pitchPath(shapeOf(tone))} pathLength={1} className={drawn && 'drawn'} style={drawn} fill="none" stroke="currentColor" strokeWidth={chart ? 3 : 4} />
  </svg>
)

let starts = 0
const started = new WeakMap<object, number>()
/** Tone lines that draw themselves while their recording plays, one word after the other. The words share its length evenly, which is close enough for clips this short. */
export function VoiceLines({ tones, src }: { tones: string[]; src?: string | null }) {
  const now = useSyncExternalStore(watchSpeaking, nowPlaying), mine = now && now.src === src ? now : null
  if (mine && !started.has(mine)) started.set(mine, ++starts)
  const each = mine ? mine.seconds / tones.length : 0
  // The key starts the drawing again when the same recording is played twice.
  return tones.map((tone, i) => <ToneShape key={`${i} ${mine ? started.get(mine) : 0}`} chart tone={tone} drawn={mine ? { '--each': `${each}s`, '--wait': `${each * i}s` } as CSSProperties : undefined} />)
}

/** Says right or wrong inside an answer, so colour is never the only sign. */
export const Verdict = ({ ok, children }: { ok: boolean; children: string }) => (
  <span className={`verdict ${ok ? 'good' : 'bad'}`}><Icon name={ok ? 'tick' : 'cross'} size={18} /><span lang="en">{children}</span></span>
)

const LETTER: Record<string, string> = { ngang: 'a', sắc: 'á', huyền: 'à', 'hỏi / ngã': 'ả ã', nặng: 'ạ' }
/** A tone as an answer: its shape, the letter a wearing its mark, and its name. */
export const ToneChoice = ({ tone }: { tone: string }) => (
  <span className="tone"><ToneShape tone={tone} /><span className="vi">{LETTER[tone]}</span><span>{tone}</span></span>
)

/** Lips for each vowel: outer width and height, then the opening, in pixels from the middle. */
const LIPS: Record<string, number[]> = { ă: [7, 6, 5, 4], â: [6, 4, 4, 2], ê: [8, 4, 6, 2], ô: [4, 5, 2, 2.6], ơ: [6, 4, 4, 2], ư: [8, 3, 6, 1] }

function Mouth({ vowel }: { vowel: string }) {
  const [w, h, iw, ih] = LIPS[vowel] ?? LIPS['ơ']
  const dots = (rx: number, ry: number) => {
    let d = ''
    for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++)
      if (((x - 7.5) / rx) ** 2 + ((y - 5.5) / ry) ** 2 <= 1) d += `M${x} ${y}h1v1h-1z`
    return d
  }
  return <svg width="64" height="48" viewBox="0 0 16 12" shapeRendering="crispEdges" aria-hidden="true"><path d={dots(w, h)} fill="var(--bad)" /><path d={dots(iw, ih)} fill="var(--bg)" /></svg>
}

const plain = (s: string) => s.toLowerCase().replace(/[.?!,]+$/, '')
const recorded = course.lessons.flatMap(l => l.items).filter(i => i.audio).map(i => [plain(i.vi), i.audio!] as const)
/** A line taught with dạ in front is also found without it. */
const clips = new Map([...recorded.map(([vi, audio]) => [vi.replace(/^dạ, /, ''), audio] as const), ...recorded])

/** Vietnamese inside a sentence. With a recording it is a button, and the teacher plays it. */
export function Said({ vi }: { vi: string }) {
  const audio = clips.get(plain(vi))
  return audio ? <button type="button" className="tap" lang="vi" aria-label={`Play ${vi}`} onClick={() => void play(audio)}>{vi}</button> : <b lang="vi">{vi}</b>
}

/** A list row with a drawing in front and a Play button when its last bold word has a recording. Written "- [tone] **má** go up". */
export function MarkRow({ kind, line, children }: { kind: string; line: string; children: React.ReactNode }) {
  const words = [...line.matchAll(/\*\*(.+?)\*\*/g)].map(m => m[1]), audio = clips.get(plain(words.at(-1) ?? ''))
  return (
    <li>
      {kind === 'tone' && <VoiceLines tones={[syllables(words[0])[0].tone]} src={audio} />}
      {kind === 'mouth' && <Mouth vowel={words[0]} />}
      <span>{children}</span>
      {audio && <Listen src={audio} />}
    </li>
  )
}
