import { useRef, useState } from 'react'
import { missedLine } from '../game/lines.ts'
import { finishPractice, type Progress } from '../game/progress.ts'
import { buildPractice } from '../game/questions.ts'
import type { Session } from '../game/session.ts'
import { today } from '../game/review.ts'
import { course, itemOf } from './course.ts'
import type { Screen } from './App.tsx'
import { useExit } from './nav.ts'
import { Results } from './Results.tsx'
import { Run } from './Run.tsx'
import { Talk } from './Talk.tsx'
import { unitOf } from './units.ts'

export function Practice({ ids, progress, update, back, go }: { ids: string[]; progress: Progress; update(p: Progress): void; back: Screen; go(s: Screen): void }) {
  const [questions] = useState(() => buildPractice(course, ids, Math.random))
  const [end, setEnd] = useState<{ before: Progress; after: Progress; missed: string[] } | null>(null)
  const now = useRef<Session | null>(null)
  const lesson = course.lessons.find(l => l.id === itemOf(ids[0])?.lesson)
  const who = unitOf(lesson?.unit ?? 1).teacher
  // Practice after a lost fight leads back to the unit. A new fight only starts when it is asked for.
  const out: Screen = back.at === 'boss' ? { at: 'unit', unit: back.unit } : back
  const save = () => {
    const s = now.current
    if (!s) return
    // A word that still has a question waiting is not settled yet.
    const clean = s.clean.filter(id => !s.queue.some(q => q.itemIds.includes(id)))
    if (clean.length || s.missed.length) update(finishPractice(progress, { ...s, clean }, today()))
  }
  useExit(end ? null : { save })
  if (end) return (
    <Results title="Practice done" who={who} says={missedLine(end.missed.length)} {...end}>
      {back.at === 'boss' && <button type="button" className="btn" onClick={() => go(back)}>Fight again</button>}
      <button type="button" className={back.at === 'boss' ? 'btn second' : 'btn'} onClick={() => go(out)}>{out.at === 'unit' ? 'Back to the unit' : 'Back to all units'}</button>
    </Results>
  )
  return (
    <div className="narrow">
      {questions.length ? <Run questions={questions} who={who} onChange={r => { now.current = r.s }} onDone={s => {
        const after = finishPractice(progress, s, today())
        update(after)
        setEnd({ before: progress, after, missed: s.missed })
      }} /> : <Talk who={who}><h1>Practice</h1><p>There are too few words here to make questions from. They will come up in your next lesson.</p></Talk>}
      <button type="button" className="btn second leave" onClick={() => go(out)}>Leave practice</button>
    </div>
  )
}
