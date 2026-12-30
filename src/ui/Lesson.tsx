import { useEffect, useRef, useState } from 'react'
import { dueItems, finishLesson, isOpen, type Progress } from '../game/progress.ts'
import { missedLine, repeatLine } from '../game/lines.ts'
import { buildLesson } from '../game/questions.ts'
import { today } from '../game/review.ts'
import { teachSteps } from '../game/teach.ts'
import type { Item, Lesson as LessonData } from '../shared/types.ts'
import { syllables } from '../shared/vi.ts'
import { type Screen } from './App.tsx'
import { Unchecked, UNCHECKED } from './Ask.tsx'
import { course } from './course.ts'
import { useKeys } from './keys.ts'
import { Listen } from './Listen.tsx'
import { MarkRow, Said, Verdict, VoiceLines } from './Marks.tsx'
import { openedBy } from './Games.tsx'
import { justFinished } from './LessonPath.tsx'
import { reloadTo } from './nav.ts'
import { loadPlace, savePlace, seeded, type Place } from './place.ts'
import { stopPlaying } from './play.ts'
import { Results } from './Results.tsx'
import { Run } from './Run.tsx'
import { effect } from './sfx.ts'
import { Talk } from './Talk.tsx'
import { unitOf } from './units.ts'

/** Paragraphs, "- " lists, "- [tone]" and "- [mouth]" lists with drawings, and **bold** for Vietnamese. That is all the lesson cards use. */
function Text({ body }: { body: string }) {
  const bold = (s: string, drawn = false) => s.split(/\*\*(.+?)\*\*/).map((part, i) => i % 2 ? drawn ? <b key={i} lang="vi">{part}</b> : <Said key={i} vi={part} /> : part)
  return body.split(/\n\s*\n/).map((block, i) => {
    const lines = block.split('\n')
    const drawn = lines.map(l => l.match(/^- \[(tone|mouth)\] (.+)/))
    if (drawn.every(m => m)) return <ul key={i} className="marks">{drawn.map((m, k) => <MarkRow key={k} kind={m![1]} line={m![2]}>{bold(m![2], true)}</MarkRow>)}</ul>
    return lines.every(l => l.startsWith('- ')) ? <ul key={i} className="list">{lines.map((l, k) => <li key={k}>{bold(l.slice(2))}</li>)}</ul> : <p key={i}>{bold(lines.join(' '))}</p>
  })
}

/** One new word: he plays it, you say it back. */
function NewWord({ item, n, of }: { item: Item; n: number; of: number }) {
  return (
    <>
      <p className="speech">{repeatLine(n, of)}</p>
      <h1 id="step-title" className="word" lang="vi">{item.vi}</h1>
      <div className="word-facts">
        <span className="voice"><VoiceLines tones={syllables(item.vi).map(s => s.tone)} src={item.audio} /></span>
        <div><p className="big">{item.en}</p>{item.say && <p className="dim">Sounds like {item.say}</p>}</div>
      </div>
      {item.audio && <Listen src={item.audio} auto label="Play it again" />}
      <p><Unchecked items={[item]} />{n === 1 && !item.checked && <span className="dim"> {UNCHECKED}</span>}</p>
    </>
  )
}

/** He plays one of the last few words, and you pick it. Nothing is scored. */
function EarCheck({ item, options, onRight, onWrong }: { item: Item; options: Item[]; onRight(): void; onWrong(): void }) {
  const [wrong, setWrong] = useState<string[]>([])
  const [right, setRight] = useState(false)
  const pick = (i: number) => {
    const o = options[i]
    if (!o || right || wrong.includes(o.id)) return
    if (o === item) { effect('good'); setRight(true); onRight() }
    else { effect('bad'); setWrong([...wrong, o.id]); onWrong() }
  }
  useKeys(!right, pick)
  const last = options.find(o => o.id === wrong.at(-1))
  return (
    <>
      <h1 id="step-title" className="ask-title">Quick check. Which one is this?</h1>
      <Listen src={item.audio!} auto label="Play it again" onSkip={onRight} />
      <div className="answers">{options.map((o, i) => (
        <button key={o.id} type="button" lang="vi" aria-disabled={right || wrong.includes(o.id)} className={`ans ${right && o === item ? 'right' : wrong.includes(o.id) ? 'wrong' : ''}`} onClick={() => pick(i)}><kbd>{i + 1}</kbd>{o.vi}{right && o === item ? <Verdict ok>Right answer</Verdict> : wrong.includes(o.id) && <Verdict ok={false}>Not this one</Verdict>}</button>
      ))}</div>
      <div className="feedback" role="status">
        {right ? <p><span className="good px big">Right.</span> <span lang="vi">{item.vi}</span>, {item.en}.</p> : last && <p><span className="bad px big">Not that one.</span> <span lang="vi">{last.vi}</span> is {last.en}. Play it again.</p>}
      </div>
    </>
  )
}

function Teach({ lesson, place, again, onMove, onDone }: { lesson: LessonData; place: Place; again: boolean; onMove(at: number, passed: number[]): void; onDone(): void }) {
  const [steps] = useState(() => teachSteps(course, lesson, seeded(place.seed)))
  const [at, setAt] = useState(place.at)
  /** Checks that were answered. The way on appears after each. */
  const [passed, setPassed] = useState<number[]>(place.passed)
  /** The check that was last answered wrong, so his face shows it. */
  const [slip, setSlip] = useState(-1)
  const button = useRef<HTMLButtonElement>(null), title = useRef<HTMLDivElement>(null)
  const step = steps[at], ready = step.kind !== 'check' || passed.includes(at), last = at === steps.length - 1
  useEffect(() => { (ready ? button.current : title.current)?.focus({ preventScroll: true }) }, [at, ready])
  useEffect(() => { onMove(at, passed) }, [at, passed])
  useEffect(() => { scrollTo(0, 0); return stopPlaying }, [at])
  return (
    <Talk who={unitOf(lesson.unit).teacher} says={at} mood={step.kind === 'check' && ready ? 'good' : slip === at ? 'bad' : 'idle'} top={<progress value={at} max={steps.length} aria-label="Teaching done">{at} of {steps.length}</progress>}>
      <div className="ask" key={at} ref={title} tabIndex={-1} role="group" aria-labelledby="step-title">
        {/* Focus moves to the button, which reads the step out once. A live region here would read it again. */}
        <div className="step" id="step">
        {step.kind === 'hello' && <><h1 id="step-title" className="ask-title">{lesson.title}</h1><p className="speech">{lesson.hello ?? 'Let’s start. I explain, then I ask.'}</p></>}
        {step.kind === 'card' && <><h1 id="step-title" className="ask-title">{step.title}</h1><Text body={step.body} /></>}
        {step.kind === 'word' && <NewWord {...step} />}
        {step.kind === 'check' && <EarCheck {...step} onRight={() => setPassed([...passed, at])} onWrong={() => setSlip(at)} />}
        </div>
        <div className="actions onward">
          {ready && <button ref={button} type="button" className="btn" aria-describedby={step.kind === 'check' ? undefined : 'step'} onKeyDown={e => { if (e.repeat) e.preventDefault() }} onClick={() => last ? onDone() : setAt(at + 1)}>{last ? 'Start questions' : at ? 'Continue' : 'Start'}</button>}
          {at > 0 && <button type="button" className="btn second" onClick={() => setAt(at - 1)}>Back</button>}
          {again && !last && <button type="button" className="btn second" onClick={onDone}>Skip to questions</button>}
        </div>
      </div>
    </Talk>
  )
}

export function Lesson({ id, progress, update, go }: { id: string; progress: Progress; update(p: Progress): void; go(s: Screen): void }) {
  const lesson = course.lessons.find(l => l.id === id)!, content = JSON.stringify(lesson)
  const fresh = (): Place => ({ seed: Math.floor(Math.random() * 2 ** 31), content, at: 0, passed: [], taught: false, questions: buildLesson(course, id, dueItems(progress, course, today()), Math.random) })
  const [saved] = useState(() => loadPlace(id, content))
  const place = useRef<Place>(null!)
  place.current ??= saved ?? fresh()
  const [taught, setTaught] = useState(place.current.taught)
  const [round, setRound] = useState(0)
  const [end, setEnd] = useState<{ before: Progress; after: Progress; missed: string[] } | null>(null)
  const keep = (part: Partial<Place>) => savePlace(id, place.current = { ...place.current, ...part })
  const back = () => go({ at: 'unit', unit: lesson.unit })

  if (end) {
    const inUnit = course.lessons.filter(l => l.unit === lesson.unit), n = inUnit.indexOf(lesson) + 1, boss = unitOf(lesson.unit)
    const next = course.lessons.find(l => !end.after.lessons.includes(l.id) && isOpen(end.after, course, { lesson: l.id }))
    const fight = !next && !end.after.bosses.includes(boss.n) && isOpen(end.after, course, { boss: boss.n })
    const games = end.before.lessons.includes(id) ? [] : openedBy(lesson.unit, n)
    return (
      <Results title="Lesson done" says={[lesson.bye, missedLine(end.missed.length)].filter(Boolean).join(' ')} who={boss.teacher} {...end} heard={lesson.variants}
        news={games.length ? `New under Games: ${games.join(' and ')}.` : undefined}>
        {next && <button type="button" className="btn" onClick={() => go({ at: 'lesson', id: next.id })}>Next: {next.title}</button>}
        {fight && <button type="button" className="btn" onClick={() => go({ at: 'boss', unit: boss.n })}>Face {boss.name}</button>}
        <button type="button" className={next || fight ? 'btn second' : 'btn'} onClick={back}>Back to the unit</button>
      </Results>
    )
  }
  return (
    <div className="narrow">
      {!taught ? <Teach key={round} lesson={lesson} place={place.current} again={progress.lessons.includes(id)} onMove={(at, passed) => { if (at) keep({ at, passed }) }} onDone={() => { keep({ taught: true }); setTaught(true) }} />
        : <Run key={round} questions={place.current.questions} who={unitOf(lesson.unit).teacher} start={place.current.run} onChange={run => keep({ run })} onDone={s => {
          const after = finishLesson(progress, id, s, today())
          savePlace(id, null)
          if (!progress.lessons.includes(id)) justFinished(id)
          reloadTo({ at: 'unit', unit: lesson.unit })
          update(after)
          setEnd({ before: progress, after, missed: s.missed })
        }} />}
      <div className="leave-row">
        {/* Nothing is lost, so nothing is asked. */}
        <button type="button" className="btn second leave" onClick={back}>Leave lesson</button>
        {saved && !round && <button type="button" className="btn second leave" onClick={() => { savePlace(id, null); place.current = fresh(); setTaught(false); setRound(1) }}>Start this lesson over</button>}
      </div>
    </div>
  )
}
