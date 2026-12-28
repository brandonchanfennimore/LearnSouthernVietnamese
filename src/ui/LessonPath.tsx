import type { CSSProperties } from 'react'
import { lotus, pad, type PadState } from '../art/path.ts'
import type { L } from '../art/px.ts'
import type { TeacherId } from '../art/teachers.ts'
import { Art, River } from './Art.tsx'
import { Sprite } from './Sprite.tsx'

export interface Space { id: string; title: string; label: string; state: PadState; action: string; boss?: TeacherId; onGo(): void }

const PADS = new Map<string, L>()
const padFor = (state: PadState, marked: boolean) => {
  const key = state + marked
  return PADS.get(key) ?? PADS.set(key, pad(state, marked)).get(key)!
}
const LOTUS = lotus()
/** How far right each space sits, so the path winds. */
const BEND = [0, 1, 2, 1]
const bend = (i: number) => BEND[i % BEND.length]

export function LessonPath({ spaces }: { spaces: Space[] }) {
  return (
    <River>
      <ol className="path">
        {spaces.map((s, i) => {
          const next = spaces[i + 1]
          return (
            <li key={s.id} className={`${s.state} ${next?.boss ? 'before-boss' : ''}`} style={{ '--k': bend(i), '--turn': bend(i + 1) - bend(i) } as CSSProperties}>
              {next && (next.boss ? [.22, .31, .4] : next.state === 'next' ? [.34, .44] : [.38, .5, .62]).map(t => <i key={t} className={next.state === 'locked' ? 'stone' : 'stone lit'} style={{ '--t': t } as CSSProperties} />)}
              <button type="button" className="space" disabled={s.state === 'locked'} aria-label={s.state === 'locked' ? undefined : `${s.action}: ${s.title}`} onClick={s.onGo}>
                <span className="pad">
                  <Art of={padFor(s.state, !s.boss)} className="leaf" />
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
