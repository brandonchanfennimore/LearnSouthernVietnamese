import { useEffect, useRef, useState } from 'react'
import { dueItems, finishLesson, type Progress } from '../game/progress.ts'
import { buildLesson } from '../game/questions.ts'
import { today } from '../game/review.ts'
import type { Lesson as LessonData } from '../shared/types.ts'
import { type Screen } from './App.tsx'
import { Unchecked } from './Ask.tsx'
import { course } from './course.ts'
import { Listen } from './Listen.tsx'
import { MarkRow } from './Marks.tsx'
import { Results } from './Results.tsx'
import { Run } from './Run.tsx'
import { sure } from './sure.ts'
import { Talk } from './Talk.tsx'
import { unitOf } from './units.ts'

/** Paragraphs, "- " lists, "- [tone]" and "- [mouth]" lists with drawings, and **bold** for Vietnamese. That is all the lesson cards use. */
function Text({ body }: { body: string }) {
  const bold = (s: string) => s.split(/\*\*(.+?)\*\*/).map((part, i) => i % 2 ? <b key={i} lang="vi">{part}</b> : part)
  return body.split(/\n\s*\n/).map((block, i) => {
    const lines = block.split('\n')
    const drawn = lines.map(l => l.match(/^- \[(tone|mouth)\] (.+)/))
    if (drawn.every(m => m)) return <ul key={i} className="marks">{drawn.map((m, k) => <MarkRow key={k} kind={m![1]} line={m![2]}>{bold(m![2])}</MarkRow>)}</ul>
    return lines.every(l => l.startsWith('- ')) ? <ul key={i} className="list">{lines.map((l, k) => <li key={k}>{bold(l.slice(2))}</li>)}</ul> : <p key={i}>{bold(lines.join(' '))}</p>
  })
}

function Teach({ lesson, onDone }: { lesson: LessonData; onDone(): void }) {
  const [at, setAt] = useState(0)
  const button = useRef<HTMLButtonElement>(null)
  const card = lesson.teach[at], words = lesson.items.filter(i => i.kind === 'word')
  useEffect(() => { button.current?.focus({ preventScroll: true }) }, [at])
  return (
    <Talk who={unitOf(lesson.unit).teacher}>
      <div className="ask" aria-live="polite">
        <h1 className="ask-title">{card ? card.title : 'New words'}</h1>
        {card ? <Text body={card.body} /> : (
          <ul className="words">{words.map(i => (
            <li key={i.id}><span className="vi" lang="vi">{i.vi}</span> <span>{i.en}{i.say && <span className="dim">, sounds like {i.say}</span>} <Unchecked items={[i]} /></span>{i.audio && <Listen src={i.audio} />}</li>
          ))}</ul>
        )}
        <div className="actions">
          <button ref={button} type="button" className="btn" onKeyDown={e => { if (e.repeat) e.preventDefault() }} onClick={() => card ? setAt(at + 1) : onDone()}>{card ? 'Continue' : 'Start questions'}</button>
          {at > 0 && <button type="button" className="btn second" onClick={() => setAt(at - 1)}>Back</button>}
        </div>
      </div>
    </Talk>
  )
}

export function Lesson({ id, progress, update, go }: { id: string; progress: Progress; update(p: Progress): void; go(s: Screen): void }) {
  const lesson = course.lessons.find(l => l.id === id)!
  const [questions] = useState(() => buildLesson(course, id, dueItems(progress, course, today()), Math.random))
  const [taught, setTaught] = useState(false)
  const [end, setEnd] = useState<{ before: Progress; after: Progress; missed: string[] } | null>(null)
  const back = () => go({ at: 'unit', unit: lesson.unit })

  if (end) return (
    <Results title="Lesson done" who={unitOf(lesson.unit).teacher} {...end} heard={lesson.variants}>
      <button type="button" className="btn" onClick={back}>Back to the unit</button>
    </Results>
  )
  return (
    <div className="narrow">
      {!taught ? <Teach lesson={lesson} onDone={() => setTaught(true)} />
        : <Run questions={questions} who={unitOf(lesson.unit).teacher} onDone={s => {
          const after = finishLesson(progress, id, s, today())
          update(after)
          setEnd({ before: progress, after, missed: s.missed })
        }} />}
      <button type="button" className="plain leave dim" onClick={async () => { if (!taught || await sure('Leave this lesson? You will start it again next time.', 'Leave', 'Keep learning')) back() }}>Leave lesson</button>
    </div>
  )
}
