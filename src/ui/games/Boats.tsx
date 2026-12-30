import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { boats, fitsBoat } from '../../game/games.ts'
import { checkAnswer, shouldSubmit, toTelex } from '../../shared/vi.ts'
import type { Item } from '../../shared/types.ts'
import { cargoBoat } from '../../art/toys.ts'
import { Art, riverTile } from '../Art.tsx'
import { LEGEND } from '../questions/TypeAnswer.tsx'
import { play } from '../play.ts'
import { effect } from '../sfx.ts'
import { useStill } from '../still.ts'
import { add, type GameProps } from './kit.ts'

const HULLS = [0, 1, 2].map(cargoBoat)
interface Load { item: Item; shown: boolean }
interface Boat extends Load { id: number; lane: number }

/** Boats drift past asking for a word. Type it before they are gone. A boat that gets away comes back once with its word showing. */
export function Boats({ items, onDone, onMood, onStep, onTally }: GameProps) {
  const [total] = useState(() => boats(items, Math.random))
  const [waiting, setWaiting] = useState<Load[]>(() => total.map(item => ({ item, shown: false })))
  const [river, setRiver] = useState<Boat[]>([])
  const [text, setText] = useState('')
  const [note, setNote] = useState('Type the Vietnamese for any boat, then press Enter.')
  const [clean, setClean] = useState<string[]>([])
  const [missed, setMissed] = useState<string[]>([])
  useEffect(() => onTally(clean, missed), [clean, missed])
  const [away, setAway] = useState(document.hidden)
  const [paused, setPaused] = useState(false)
  const id = useRef(0), told = useRef(false), input = useRef<HTMLInputElement>(null), still = useStill()

  useEffect(() => {
    const look = () => setAway(document.hidden)
    document.addEventListener('visibilitychange', look)
    input.current?.focus({ preventScroll: true })
    return () => document.removeEventListener('visibilitychange', look)
  }, [])
  // The next boat leaves when the river is empty, or a while after the last change.
  useEffect(() => {
    onStep(total.length - waiting.length - river.length, total.length)
    if (!waiting.length && !river.length) {
      if (!told.current) { told.current = true; onDone({ score: clean.length, of: total.length, clean, missed }) }
      return
    }
    if (!waiting.length || river.length > 2 || away || paused) return
    const timer = setTimeout(() => {
      if (document.querySelector('dialog[open]')) return setAway(false)
      const lane = [0, 1, 2].find(l => !river.some(b => b.lane === l))!
      setRiver([...river, { ...waiting[0], id: id.current++, lane }])
      setWaiting(waiting.slice(1))
    }, river.length ? 4500 : 300)
    return () => clearTimeout(timer)
  }, [river, waiting, away, paused])

  const gone = (b: Boat) => {
    onMood('bad')
    setMissed(add(missed, b.item.id))
    setRiver(r => r.filter(x => x.id !== b.id))
    if (!b.shown) setWaiting(w => [...w, { item: b.item, shown: true }])
    setNote(b.shown ? `That one was ${b.item.vi}, ${b.item.en}.` : `Gone. The boat for “${b.item.en}” will come round once more.`)
  }
  const send = () => {
    if (!text.trim()) return
    const b = river.find(x => fitsBoat(text, x.item, items))
    if (!b) {
      const tone = river.some(x => { const m = checkAnswer(text, x.item.vi, x.item.accept); return !m.ok && m.kind === 'tone' })
      const keys = river.some(x => text.trim().toLowerCase() === toTelex(x.item.vi) && toTelex(x.item.vi) !== x.item.vi.toLowerCase())
      effect('bad'); onMood('bad')
      return setNote(keys ? 'Those are the right keys, but your Vietnamese keyboard is off. Switch it on in the menu bar.' : tone ? 'Right letters. Check the tone mark.' : 'No boat wants that one.')
    }
    effect('good'); onMood('good')
    if (b.item.audio) void play(b.item.audio)
    if (!b.shown) setClean(add(clean, b.item.id))
    setRiver(river.filter(x => x !== b))
    setNote(`Loaded: ${b.item.vi}, ${b.item.en}.`)
    setText('')
  }
  const hint = () => {
    const b = river.find(x => !x.shown)
    if (!b) return
    setMissed(add(missed, b.item.id))
    setRiver(river.map(x => x === b ? { ...b, shown: true } : x))
    input.current?.focus()
  }
  return (
    <>
      <div className={`market ${away || paused ? 'paused' : ''}`} style={{ backgroundImage: riverTile() }}>
        {river.map(b => (
          <div key={b.id} className={`drift ${still ? 'moored' : ''}`} style={{ '--lane': b.lane } as CSSProperties} onAnimationEnd={e => { if (e.target === e.currentTarget) gone(b) }}>
            <span className="tag">{b.shown && <b lang="vi">{b.item.vi}</b>} {b.item.en}</span><Art of={HULLS[b.id % 3]} />
          </div>
        ))}
      </div>
      <div className="under">
        <div className="typing">
          <input ref={input} value={text} onChange={e => { setText(e.target.value); onMood('idle') }} aria-label="Vietnamese word" lang="vi" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            onKeyDown={e => { if (!e.repeat && shouldSubmit(e.nativeEvent)) { e.preventDefault(); send() } }} />
          <button type="button" className="btn" disabled={!text.trim()} onClick={send}>Load</button>
          <button type="button" className="btn second" disabled={!river.some(b => !b.shown)} onClick={hint}>Show a word</button>
          {!still && <button type="button" className="btn second" onClick={() => { setPaused(!paused); input.current?.focus() }}>{paused ? 'Carry on' : 'Pause'}</button>}
        </div>
        <p role="status">{note}</p>
        <p className="keys dim">{LEGEND.map(([k, v]) => <span key={k}><kbd>{k}</kbd> {v}</span>)}</p>
      </div>
    </>
  )
}
