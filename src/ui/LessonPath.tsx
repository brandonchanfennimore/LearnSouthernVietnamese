import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { lotus, pad, type PadState } from '../art/path.ts'
import type { L } from '../art/px.ts'
import type { TeacherId } from '../art/teachers.ts'
import { frog } from '../art/toys.ts'
import { Art, River } from './Art.tsx'
import { effect } from './sfx.ts'
import { Sprite } from './Sprite.tsx'
import { useStill } from './still.ts'

export interface Space { id: string; title: string; label: string; state: PadState; action: string; boss?: TeacherId; onGo(): void }

const PADS = new Map<string, L>()
const padFor = (state: PadState, marked: boolean) => {
  const key = state + marked
  return PADS.get(key) ?? PADS.set(key, pad(state, marked)).get(key)!
}
const LOTUS = lotus(), FROG = frog()
/** How far right each space sits, so the path winds. */
const BEND = [0, 1, 2, 1]
const bend = (i: number) => BEND[i % BEND.length]

let finished = ''
/** Tells the path which lesson was finished for the first time, so it can open the next space in front of the player. */
export const justFinished = (id: string) => { finished = id }
/** When the new pad has opened and the frog is on it. Matches the times in theme.css. */
const LANDED = 1250

export function LessonPath({ spaces }: { spaces: Space[] }) {
  const still = useStill(), fresh = useRef<HTMLLIElement>(null)
  /** The space that has just opened, or 0. */
  const [opened] = useState(() => { const i = spaces.findIndex(s => s.id === finished) + 1; return spaces[i]?.state === 'next' ? i : 0 })
  /** The frog is the player. It waits on the next lesson, or on the last one once they are all done. */
  const here = spaces.findLastIndex(s => !s.boss && s.state !== 'locked')
  useEffect(() => {
    finished = ''
    if (!opened) return
    // After App has scrolled the new screen to the top.
    const look = requestAnimationFrame(() => fresh.current?.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }))
    const sound = setTimeout(() => effect('open'), still ? 0 : LANDED)
    return () => { cancelAnimationFrame(look); clearTimeout(sound) }
  }, [])
  return (
    <River>
      <ol className="path">
        {spaces.map((s, i) => {
          const next = spaces[i + 1]
          return (
            <li key={s.id} ref={opened === i ? fresh : undefined} className={`${s.state} ${next?.boss ? 'before-boss' : ''} ${opened && opened === i ? 'opened' : ''} ${opened && opened === i + 1 ? 'lights' : ''}`} style={{ '--k': bend(i), '--turn': bend(i + 1) - bend(i), '--from': i ? bend(i - 1) - bend(i) : 0 } as CSSProperties}>
              {next && (next.boss ? [.22, .31, .4] : next.state === 'next' ? [.34, .44] : [.38, .5, .62]).map((t, n) => <i key={t} className={next.state === 'locked' ? 'stone' : 'stone lit'} style={{ '--t': t, '--n': n } as CSSProperties} />)}
              <button type="button" className="space" disabled={s.state === 'locked'} aria-label={s.state === 'locked' ? undefined : `${s.action}: ${s.title}`} onClick={s.onGo}>
                <span className="pad">
                  <Art of={padFor(s.state, !s.boss && i !== here)} className="leaf" />
                  {opened === i && opened > 0 && <Art of={padFor('locked', !s.boss)} className="leaf shut" />}
                  {i === here && <span className="you"><Art of={FROG} /></span>}
                  {s.boss && <span className="on-pad"><Sprite who={s.boss} box={120} /></span>}
                  {s.state === 'next' && <span className="flag px">{s.action}</span>}
                </span>
                <span className="space-text"><span className="px big">{s.title}</span><span>{s.label}{s.state === 'locked' ? ', locked' : s.state === 'done' ? ', done' : ''}</span></span>
              </button>
              {i % 2 === 0 && <Art of={LOTUS} className={i % 4 ? 'lotus' : 'lotus far'} />}
            </li>
          )
        })}
      </ol>
    </River>
  )
}
