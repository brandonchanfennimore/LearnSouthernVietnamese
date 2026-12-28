import { useState } from 'react'
import { missedLine } from '../game/lines.ts'
import { finishPractice, type Progress } from '../game/progress.ts'
import { buildPractice } from '../game/questions.ts'
import { today } from '../game/review.ts'
import { course, itemOf } from './course.ts'
import { Results } from './Results.tsx'
import { Run } from './Run.tsx'
import { Talk } from './Talk.tsx'
import { unitOf } from './units.ts'

export function Practice({ ids, progress, update, onBack }: { ids: string[]; progress: Progress; update(p: Progress): void; onBack(): void }) {
  const [questions] = useState(() => buildPractice(course, ids, Math.random))
  const [end, setEnd] = useState<{ before: Progress; after: Progress; missed: string[] } | null>(null)
  const lesson = course.lessons.find(l => l.id === itemOf(ids[0])?.lesson)
  const who = unitOf(lesson?.unit ?? 1).teacher
  if (end) return <Results title="Practice done" who={who} says={missedLine(end.missed.length)} {...end}><button type="button" className="btn" onClick={onBack}>Continue</button></Results>
  return (
    <div className="narrow">
      {questions.length ? <Run questions={questions} who={who} onDone={s => {
        const after = finishPractice(progress, s, today())
        update(after)
        setEnd({ before: progress, after, missed: s.missed })
      }} /> : <Talk who={who}><h1>Practice</h1><p>There are too few words here to make questions from. They will come up in your next lesson.</p></Talk>}
      <button type="button" className="btn second leave" onClick={onBack}>Leave practice</button>
    </div>
  )
}
