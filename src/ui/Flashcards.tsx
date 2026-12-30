import { useEffect, useRef, useState } from 'react'
import { cardsFor, cleanOf, noteOn, rate, startRound, type Card } from '../game/cards.ts'
import { missedLine } from '../game/lines.ts'
import { finishExtra, type Progress } from '../game/progress.ts'
import { shuffle } from '../game/questions.ts'
import { today } from '../game/review.ts'
import type { Screen } from './App.tsx'
import { course } from './course.ts'
import { useKeys } from './keys.ts'
import { Listen } from './Listen.tsx'
import { useExit } from './nav.ts'
import { stopPlaying } from './play.ts'
import { Results } from './Results.tsx'
import { effect } from './sfx.ts'
import { Talk } from './Talk.tsx'
import { unitOf } from './units.ts'

const SITTING = 20
const count = (n: number) => n === 1 ? '1 card' : `${n} cards`

/** A deck that was not built comes back as the game's own page, so look for the zip file's first letters. */
async function getDeck(name: string, saveAs: string): Promise<string> {
  try {
    const file = await (await fetch(`/anki/${name}.apkg`)).blob()
    if (await file.slice(0, 2).text() !== 'PK') return 'That deck has not been built yet. Run npm run anki, then try again.'
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = `${saveAs}.apkg`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    return 'Saved to your downloads folder. Open it to add the cards to Anki.'
  } catch {
    return 'The download did not work. Check that the game is still running, then try again.'
  }
}

export function DeckList({ unit, progress, go }: { unit: number; progress: Progress; go(s: Screen): void }) {
  const [note, setNote] = useState('')
  const lessons = course.lessons.filter(l => l.unit === unit), open = lessons.filter(l => progress.lessons.includes(l.id))
  const save = async (name: string, saveAs: string) => { setNote('Getting the deck.'); setNote(await getDeck(name, saveAs)) }
  const ready = cardsFor(open.flatMap(l => l.items)).length
  return (
    <>
      <h2>All your cards</h2>
      <p>{open.length ? `${count(ready)} from the lessons you have finished. Say the answer out loud before you turn a card over.` : 'Finish lesson 1 and its cards open here.'}</p>
      <div className="actions">
        {ready > 0 && <button type="button" className="btn" onClick={() => go({ at: 'cards', unit })}>Study {count(Math.min(SITTING, ready))}</button>}
        {!open.length && <button type="button" className="btn" onClick={() => go({ at: 'lesson', id: lessons[0].id })}>Start lesson 1</button>}
      </div>
      {open.length > 0 && <>
        <h2>By lesson</h2>
        <ul className="decks">
          {open.map(l => (
            <li key={l.id}>
              <span><span className="px big">{lessons.indexOf(l) + 1}. {l.title}</span><br /><span className="dim">{count(cardsFor(l.items).length)}</span></span>
              <button type="button" className="btn second" aria-label={`Study ${l.title}`} onClick={() => go({ at: 'cards', unit, lesson: l.id })}>Study</button>
            </li>
          ))}
        </ul>
      </>}
      <h2>Anki</h2>
      <p>The same cards for the Anki app, if you use it.</p>
      <div className="actions"><button type="button" className="btn second" onClick={() => void save(`unit-${unit}`, `Vietnamese unit ${unit}`)}>Download unit {unit} for Anki</button></div>
      <details>
        <summary>One lesson at a time</summary>
        <ul className="decks">
          {lessons.map((l, i) => (
            <li key={l.id}><span>{i + 1}. {l.title}</span><button type="button" className="btn second" aria-label={`Download the Anki deck for ${l.title}`} onClick={() => void save(l.id, `Vietnamese unit ${unit} lesson ${i + 1}`)}>Anki deck</button></li>
          ))}
        </ul>
      </details>
      <p role="status">{note}</p>
    </>
  )
}

/** Cards due for review and new ones first. */
function deckFor(unit: number, lesson: string | undefined, p: Progress): Card[] {
  const day = today(), items = course.lessons.filter(l => l.unit === unit && p.lessons.includes(l.id) && (!lesson || l.id === lesson)).flatMap(l => l.items)
  const waits = (c: Card) => Number((p.strength[c.item.id]?.due ?? '') > day)
  return shuffle(cardsFor(items), Math.random).sort((a, b) => waits(a) - waits(b))
}

export function Flashcards({ unit, lesson, progress, update, go }: { unit: number; lesson?: string; progress: Progress; update(p: Progress): void; go(s: Screen): void }) {
  const [deck, setDeck] = useState(() => deckFor(unit, lesson, progress))
  const [r, setR] = useState(() => startRound(deck.slice(0, SITTING)))
  const [turned, setTurned] = useState(false)
  const [end, setEnd] = useState<{ before: Progress; after: Progress; missed: string[] } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const card = r.queue[0], who = unitOf(unit).teacher, total = r.done + r.queue.length
  useEffect(() => { button.current?.focus({ preventScroll: true }) }, [card, turned])

  const back = () => go({ at: 'unit', unit, tab: 'cards' })
  // What was answered so far still counts.
  useExit(!end && r.seen.length ? { save: () => update(finishExtra(progress, cleanOf(r), r.missed, today())) } : null)
  const answer = (got: boolean) => {
    if (!turned) return
    stopPlaying()
    const to = rate(r, got)
    effect(got ? 'good' : 'bad')
    setTurned(false)
    setR(to)
    if (to.queue.length) return
    const after = finishExtra(progress, cleanOf(to), to.missed, today())
    update(after)
    setEnd({ before: progress, after, missed: to.missed })
  }
  useKeys(!end && turned, i => { if (i < 2) answer(i === 1) })

  if (end) {
    const rest = deck.slice(SITTING)
    return (
      <Results title="Cards done" who={who} says={missedLine(end.missed.length)} {...end}>
        {rest.length > 0 && <button type="button" className="btn" onClick={() => { setDeck(rest); setR(startRound(rest.slice(0, SITTING))); setEnd(null) }}>Next {count(Math.min(SITTING, rest.length))}</button>}
        <button type="button" className={rest.length ? 'btn second' : 'btn'} onClick={back}>Back to flashcards</button>
      </Results>
    )
  }
  const { item, to } = card, note = noteOn(item, course)
  return (
    <div className="narrow run">
      <Talk who={who} says={r.done + r.seen.length} top={<progress value={r.done} max={total} aria-label="Cards done">{r.done} of {total}</progress>}>
        <div className="play">
          <h1 className="sr">Flashcards</h1>
          <div className="tape flash" aria-live="polite">
            <p className="tape-side">{to === 'english' ? 'What does it mean?' : 'Say it in Vietnamese'}</p>
            <p className="tape-text" lang={to === 'english' ? 'vi' : undefined}>{to === 'english' ? item.vi : item.en}</p>
            {turned && <div className="tape-back"><p className="tape-text" lang={to === 'english' ? undefined : 'vi'}>{to === 'english' ? item.en : item.vi}</p>{note && <p>{note}</p>}</div>}
          </div>
          {item.audio && (to === 'english' || turned) && <Listen key={card.key + (to === 'english' ? '' : r.done)} src={item.audio} auto label="Play it again" />}
          <div className="actions onward">
            {!turned ? <button ref={button} type="button" className="btn" onClick={() => setTurned(true)}>Turn it over</button> : (
              <>
                <button type="button" className="btn second" onClick={() => answer(false)}><kbd>1</kbd> Again</button>
                <button ref={button} type="button" className="btn" onKeyDown={e => { if (e.repeat) e.preventDefault() }} onClick={() => answer(true)}><kbd>2</kbd> Got it</button>
              </>
            )}
          </div>
        </div>
      </Talk>
      <button type="button" className="btn second leave" onClick={back}>Leave the cards</button>
    </div>
  )
}
