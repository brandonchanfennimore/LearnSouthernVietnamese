import { useEffect, useRef, useState } from 'react'
import { answerBoss, nextBoss, skipBoss, startBoss, type Boss } from '../game/boss.ts'
import { finishBoss, type Progress } from '../game/progress.ts'
import { buildBoss } from '../game/questions.ts'
import { today } from '../game/review.ts'
import type { Screen } from './App.tsx'
import { Ask } from './Ask.tsx'
import { course } from './course.ts'
import { Results } from './Results.tsx'
import { Scene } from './Scene.tsx'
import { effect } from './sfx.ts'
import { Sprite } from './Sprite.tsx'
import { sure } from './sure.ts'
import { unitOf } from './units.ts'

const HEARTS = 5
const Heart = ({ full }: { full: boolean }) => (
  <svg className={full ? '' : 'gone'} width="28" height="24" viewBox="0 0 7 6" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#fb7185" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" /><path fill="#fecdd3" d="M1 1h1v1H1z" />
  </svg>
)

interface Props { unit: number; progress: Progress; update(p: Progress): void; go(s: Screen): void }

export function BossFight(props: Props) {
  const [round, setRound] = useState(0)
  return <Fight key={round} {...props} again={() => setRound(round + 1)} />
}

function Fight({ unit, progress, update, go, again }: Props & { again(): void }) {
  const boss = unitOf(unit)
  const [b, setB] = useState(() => startBoss(buildBoss(course, unit, Math.random)))
  const [total] = useState(b.hp)
  const [step, setStep] = useState(0)
  const [mood, setMood] = useState<'idle' | 'good' | 'bad'>('idle')
  const [end, setEnd] = useState<{ before: Progress; after: Progress; missed: string[] } | null>(null)
  const told = useRef(false)

  useEffect(() => {
    if (told.current || (b.phase !== 'won' && b.phase !== 'lost')) return
    told.current = true
    const after = finishBoss(progress, unit, b, today())
    update(after)
    setEnd({ before: progress, after, missed: b.missed })
  }, [b])

  const move = (to: Boss) => {
    if (to.phase !== 'reveal') { setStep(step + 1); setMood('idle') }
    setB(to)
  }
  if (end) {
    const won = b.phase === 'won', back = () => go({ at: 'unit', unit })
    return (
      <Results title={won ? `You beat ${boss.name}` : `${boss.name} wins this time`} who={boss.teacher} mood={won ? 'bad' : 'good'} lost={!won} {...end}>
        {won ? <button type="button" className="btn" onClick={back}>Back to the unit</button> : (
          <>
            {b.missed.length > 0 && <button type="button" className="btn" onClick={() => go({ at: 'practice', ids: b.missed, back: { at: 'boss', unit } })}>Practise missed words</button>}
            <button type="button" className="btn second" onClick={again}>Try again</button>
            <button type="button" className="btn second" onClick={back}>Back to the unit</button>
          </>
        )}
      </Results>
    )
  }
  const q = b.queue[0]
  if (!q) return null
  // The hit shows as soon as the answer is right, before Continue is pressed.
  const hit = mood === 'good', hp = b.hp - Number(hit)
  return (
    <div className="battle">
      <div className="corner">
      <section className="arena">
        <Scene world="mekong" />
        <div className="guide"><div className={hit ? 'hit' : ''}><Sprite who={boss.teacher} mood={hit ? 'bad' : mood === 'bad' ? 'good' : 'idle'} box={180} /></div></div>
      </section>
      <div className="fight px big">
        <label>{boss.name}<progress value={hp} max={total}>{hp} of {total}</progress></label>
        <span className="hearts" role="img" aria-label={`${b.hearts} of ${HEARTS} hearts left`}>{Array.from({ length: HEARTS }, (_, i) => <Heart key={i} full={i < b.hearts} />)}</span>
      </div>
      </div>
      <div>
        <div className="box"><Ask key={step} q={q} phase={b.phase === 'reveal' ? 'reveal' : 'ask'} onMood={m => { setMood(m); if (m !== 'idle') effect(m === 'good' ? 'hit' : 'hurt') }} onResult={ok => move(answerBoss(b, ok))} onNext={() => move(nextBoss(b))} onSkip={() => move(skipBoss(b))} /></div>
        <button type="button" className="plain leave dim" onClick={async () => { if (await sure('Leave the fight? It starts over next time.', 'Leave', 'Keep fighting')) go({ at: 'unit', unit }) }}>Leave the fight</button>
      </div>
    </div>
  )
}
