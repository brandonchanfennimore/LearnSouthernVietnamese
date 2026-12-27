import { useEffect, useRef, useState } from 'react'
import type { TeacherId } from '../art/teachers.ts'
import type { Question } from '../game/questions.ts'
import { answer, next, skip, startSession, type Session } from '../game/session.ts'
import { Ask } from './Ask.tsx'
import { effect } from './sfx.ts'
import { Talk } from './Talk.tsx'

/** Plays a set of questions to the end. Used by lessons and by practice. */
export function Run({ questions, who, onDone }: { questions: Question[]; who: TeacherId; onDone(s: Session): void }) {
  const [s, setS] = useState(() => startSession(questions))
  const [step, setStep] = useState(0)
  const [mood, setMood] = useState<'idle' | 'good' | 'bad'>('idle')
  const told = useRef(false)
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
      <progress value={done} max={questions.length} aria-label="Questions done">{done} of {questions.length}</progress>
      <Talk who={who} mood={mood}>
        <Ask key={step} q={q} phase={s.phase} onMood={m => { setMood(m); if (m !== 'idle') effect(m) }} onResult={ok => move(answer(s, ok))} onNext={() => move(next(s))} onSkip={() => move(skip(s))} />
      </Talk>
    </div>
  )
}
