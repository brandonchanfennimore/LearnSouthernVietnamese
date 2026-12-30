import { useEffect, useRef, useState } from 'react'
import type { TeacherId } from '../art/teachers.ts'
import type { Question } from '../game/questions.ts'
import { aside, rightLine, wrongLine } from '../game/lines.ts'
import { answer, next, skip, startSession, type Session } from '../game/session.ts'
import { Ask } from './Ask.tsx'
import type { RunState } from './place.ts'
import { effect } from './sfx.ts'
import { Talk } from './Talk.tsx'

/** Plays a set of questions to the end. Used by lessons and by practice. */
export function Run({ questions, who, start, onChange, onDone }: { questions: Question[]; who: TeacherId; start?: RunState; onChange?(r: RunState): void; onDone(s: Session): void }) {
  const [s, setS] = useState(() => start?.s ?? startSession(questions))
  const [step, setStep] = useState(start?.step ?? 0)
  const [mood, setMood] = useState<'idle' | 'good' | 'bad'>('idle')
  const [streak, setStreak] = useState(start?.streak ?? 0)
  const told = useRef(false)
  useEffect(() => { if (s.phase !== 'done') onChange?.({ s, step, streak }) }, [s])
  useEffect(() => { if (s.phase === 'done' && !told.current) { told.current = true; onDone(s) } }, [s])

  const move = (to: Session) => {
    if (to.phase === 'ask' || to.phase === 'done') setStep(step + 1)
    setS(to)
  }
  const q = s.queue[0]
  if (!q) return null
  const done = questions.length - new Set(s.queue.map(x => x.key)).size
  return (
    <div className="run">
      <Talk who={who} mood={mood} says={step} top={<><progress value={done} max={questions.length} aria-label="Questions done">{done} of {questions.length}</progress>{aside(done, questions.length) && <p className="aside">{aside(done, questions.length)}</p>}</>}>
        <Ask key={step} q={q} phase={s.phase} says={{ right: rightLine('teacher', step, streak), wrong: wrongLine('teacher', step) }}
          onMood={m => { setMood(m); if (m !== 'idle') { effect(m); setStreak(m === 'good' ? streak + 1 : 0) } }} onResult={ok => move(answer(s, ok))} onNext={() => move(next(s))} onSkip={() => move(skip(s))} />
      </Talk>
    </div>
  )
}
