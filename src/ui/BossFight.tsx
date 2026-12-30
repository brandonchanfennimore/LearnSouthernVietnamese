import { useEffect, useRef, useState } from 'react'
import { BOSS_BEATEN, BOSS_WINS, rightLine, wrongLine } from '../game/lines.ts'
import { answerBoss, nextBoss, skipBoss, startBoss, type Boss } from '../game/boss.ts'
import { finishBoss, type Progress } from '../game/progress.ts'
import { buildBoss, shuffle } from '../game/questions.ts'
import { today } from '../game/review.ts'
import type { Screen } from './App.tsx'
import { Ask } from './Ask.tsx'
import { course } from './course.ts'
import { Hearts } from './Hearts.tsx'
import { useExit } from './nav.ts'
import { Results } from './Results.tsx'
import { effect } from './sfx.ts'
import { Talk } from './Talk.tsx'
import { unitOf } from './units.ts'

const HEARTS = 5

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
  /** One line for his wife and two for her parents, all confirmed by a native speaker. */
  const [canSay] = useState(() => {
    const lines = shuffle(course.lessons.filter(l => l.unit === unit).flatMap(l => l.items).filter(i => i.kind === 'sentence' && i.checked), Math.random)
    return [...lines.filter(i => i.to === 'em').slice(0, 1), ...lines.filter(i => i.to === 'parents').slice(0, 2)]
  })
  useExit(end ? null : { ask: ['Leave the fight? It starts over next time.', 'Leave', 'Keep fighting'] })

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
      <Results title={won ? `You beat ${boss.name}` : `${boss.name} wins this time`} who={boss.teacher} says={won ? BOSS_BEATEN : BOSS_WINS} canSay={won ? canSay : []} lost={!won} {...end}>
        {won ? <button type="button" className="btn" onClick={back}>Back to the unit</button> : (
          <>
            {b.missed.length > 0 && <button type="button" className="btn" onClick={() => go({ at: 'practice', ids: b.missed, back: { at: 'boss', unit } })}>Practice missed words</button>}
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
    <div className="narrow battle">
      <Talk who={boss.teacher} mood={hit ? 'bad' : mood === 'bad' ? 'good' : 'idle'} hit={hit} top={
        <div className="fight px big">
          <label>{boss.name}<progress value={hp} max={total}>{hp} of {total}</progress></label>
          <Hearts left={b.hearts} of={HEARTS} />
        </div>}>
        <Ask key={step} q={q} phase={b.phase === 'reveal' ? 'reveal' : 'ask'} oneTry says={{ right: rightLine('boss', step, 0), wrong: wrongLine('boss', step) }} onMood={m => { setMood(m); if (m !== 'idle') effect(m === 'good' ? 'hit' : 'hurt') }} onResult={ok => move(answerBoss(b, ok))} onNext={() => move(nextBoss(b))} onSkip={() => move(skipBoss(b))} />
      </Talk>
      <button type="button" className="btn second leave" onClick={() => go({ at: 'unit', unit })}>Leave the fight</button>
    </div>
  )
}
