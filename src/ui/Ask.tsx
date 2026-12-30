import { useEffect, useRef, useState, type ComponentType } from 'react'
import type { QType, Question } from '../game/questions.ts'
import type { Session } from '../game/session.ts'
import type { Item } from '../shared/types.ts'
import { itemOf } from './course.ts'
import { Listen } from './Listen.tsx'
import { stopPlaying } from './play.ts'
import { Choice } from './questions/Choice.tsx'
import { DinnerTable } from './questions/DinnerTable.tsx'
import { FixIt } from './questions/FixIt.tsx'
import { Match } from './questions/Match.tsx'
import type { QuestionProps } from './questions/props.ts'
import { SayBack } from './questions/SayBack.tsx'
import { Tiles } from './questions/Tiles.tsx'
import { TypeAnswer } from './questions/TypeAnswer.tsx'

/** The instruction under the prompt, for questions whose prompt does not already say what to do. */
const KINDS: Record<QType, [ComponentType<QuestionProps>, string?]> = {
  'tone-catch': [Choice], 'tone-pair': [Choice], 'sound-alikes': [Choice], 'hear-it': [Choice], 'real-talk': [Choice],
  'blank-pick': [Choice, 'Pick the missing word'], 'whos-here': [Choice],
  dictation: [TypeAnswer], 'blank-type': [TypeAnswer, 'Type the missing word'], 'type-it': [TypeAnswer, 'Type it in Vietnamese'],
  casual: [TypeAnswer, 'Make it casual, the way you would say it to em'],
  tiles: [Tiles, 'Put it in Vietnamese'], match: [Match], 'fix-it': [FixIt, 'Find the wrong word, then type the right one'],
  'dinner-table': [DinnerTable], 'say-back': [SayBack, 'Say it back'],
}
const SAID_TO = { anyone: '', em: 'You say this to em.', parents: 'You say this to her parents.' }

export const UNCHECKED = 'It comes from a Southern source, but your wife or another native speaker hasn’t confirmed it yet.'
export const Unchecked = ({ items }: { items: Item[] }) =>
  items.some(i => !i.checked) ? <span className="unchecked" title={UNCHECKED}>{items.length > 1 ? 'some not checked yet' : 'not checked yet'}</span> : null

function Reason({ q }: { q: Question }) {
  const items = q.itemIds.map(itemOf).filter(i => !!i)
  const why = !q.made ? null : q.made.type === 'whos-here' ? q.made.options[q.made.answer].why : 'why' in q.made ? q.made.why : null
  if (q.type === 'match') return <p><Unchecked items={items} /></p>
  if (q.made?.type === 'casual') return <><p className="vi" lang="vi">{q.vi}</p><p>{why}</p></>
  // Named in words, because the green option alone is easy to miss.
  const right = q.made?.type === 'fix-it' ? q.made.right : q.made && q.options ? q.options[q.answer!] : ''
  if (q.made) return <>{right && <p>The right answer: <span className="vi" lang={q.type === 'real-talk' ? undefined : 'vi'}>{right}</span></p>}{why && <p>{why}</p>}</>
  const i = items[0]
  if (!i) return null
  const example = i.example && itemOf(i.example)
  return (
    <>
      <p className="vi"><span lang="vi">{i.vi}</span> <span className="dim">{i.en}</span> <Unchecked items={[i]} /></p>
      {(i.say || SAID_TO[i.to]) && <p className="dim">{i.say && `Sounds like: ${i.say}. `}{SAID_TO[i.to]}</p>}
      {i.audio && !q.audio && <Listen src={i.audio} auto />}
      {example && <p><span className="dim">In a sentence:</span> <span className="vi" lang="vi">{example.vi}</span> <span className="dim">{example.en}</span> <Unchecked items={[example]} /></p>}
      {example && example.audio && <Listen src={example.audio} label="Play the sentence" />}
    </>
  )
}

/** One question from asking to Continue. The parent only hears about a right answer once Continue is pressed. */
export function Ask({ q, phase, oneTry, says, onResult, onNext, onSkip, onMood }: {
  q: Question; phase: Session['phase']; oneTry?: boolean
  /** What the teacher says to a right answer and to a wrong one. */
  says: { right: string; wrong: string }
  onResult(ok: boolean): void; onNext(): void; onSkip(): void; onMood(mood: 'idle' | 'good' | 'bad'): void
}) {
  const [right, setRight] = useState(false)
  const [note, setNote] = useState('')
  const heading = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null), feedback = useRef<HTMLDivElement>(null)
  const [Kind, label] = KINDS[q.type]
  const over = right || phase === 'reveal'

  useEffect(() => {
    onMood('idle')
    if (!heading.current?.parentElement?.contains(document.activeElement)) heading.current?.focus()
    return stopPlaying
  }, [])
  useEffect(() => {
    if (!over) return
    onward.current?.focus({ preventScroll: true })
    // The way on is stuck to the bottom, so bring the explanation up from behind it.
    feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [over])

  const answered = (ok: boolean, text = '') => {
    setNote(text)
    onMood(ok ? 'good' : 'bad')
    if (ok) setRight(true)
    else onResult(false)
  }
  return (
    <div className="ask">
      <h1 ref={heading} tabIndex={-1} lang={['blank-pick', 'blank-type', 'casual', 'fix-it', 'say-back'].includes(q.type) ? 'vi' : undefined} className={q.type === 'say-back' ? 'ask-title sr' : 'ask-title'}>{q.prompt}</h1>
      {label && <p className="dim">{label}</p>}
      <Kind q={q} phase={over ? 'reveal' : phase} oneTry={oneTry} onAnswer={answered} onSkip={onSkip} />
      <div ref={feedback} className="feedback" role="status">
        {right && <p className="good px big">{says.right}</p>}
        {phase === 'reveal' && <p className="bad px big">{says.wrong}</p>}
        {phase === 'retry' && !right && <p><span className="bad px big">Not quite. Try once more.</span> {note}</p>}
        {phase === 'reveal' && note && <p>{note}</p>}
        {over && <Reason q={q} />}
      </div>
      {over && <div className="onward"><button ref={onward} type="button" className="btn" onKeyDown={e => { if (e.repeat) e.preventDefault() }} onClick={() => right ? onResult(true) : onNext()}>Continue</button></div>}
    </div>
  )
}
