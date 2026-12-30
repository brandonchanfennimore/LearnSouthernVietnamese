import { useEffect, useRef, useState } from 'react'
import { cluesIn, tapes } from '../../game/games.ts'
import { phone, table } from '../../art/toys.ts'
import { Art } from '../Art.tsx'
import { Unchecked } from '../Ask.tsx'
import { useKeys } from '../keys.ts'
import { Verdict } from '../Marks.tsx'
import { Listen } from '../Listen.tsx'
import { effect } from '../sfx.ts'
import { add, type GameProps } from './kit.ts'

const PLACES = [{ to: 'em', art: phone(), label: 'Text it to em' }, { to: 'parents', art: table(), label: 'Say it at her parents’ table' }] as const

/** A line on a tape. Is it for your wife, or for her parents? */
export function Tapes({ items, onDone, onMood, onStep, onTally }: GameProps) {
  const [all] = useState(() => tapes(items, Math.random))
  const [at, setAt] = useState(0)
  const [sent, setSent] = useState<string | null>(null)
  const [clean, setClean] = useState<string[]>([])
  const [missed, setMissed] = useState<string[]>([])
  useEffect(() => onTally(clean, missed), [clean, missed])
  const onward = useRef<HTMLButtonElement>(null)
  const item = all[at], ok = sent === item.to, clues = cluesIn(item), person = item.to === 'em' ? 'your wife' : 'her parents'
  useEffect(() => onStep(at, all.length), [at])
  useEffect(() => { if (sent) onward.current?.focus({ preventScroll: true }) }, [sent])
  const send = (i: number) => {
    const to = PLACES[i]?.to
    if (!to || sent) return
    setSent(to)
    if (to === item.to) { effect('good'); onMood('good'); setClean(add(clean, item.id)) }
    else { effect('bad'); onMood('bad'); setMissed(add(missed, item.id)) }
  }
  useKeys(!sent, send)
  const next = () => {
    onMood('idle')
    if (at + 1 === all.length) return onDone({ score: clean.length, of: all.length, clean, missed })
    setAt(at + 1); setSent(null)
  }
  return (
    <>
      <div className="tape"><p className="tape-text" lang="vi">{item.vi}</p><p>{item.en}</p></div>
      <div className="places">{PLACES.map((p, i) => (
        <button key={p.to} type="button" disabled={!!sent} className={`ans place ${sent && p.to === item.to ? 'right' : sent === p.to ? 'wrong' : ''}`} onClick={() => send(i)}><Art of={p.art} /><span><kbd>{i + 1}</kbd> {p.label}</span>{sent && p.to === item.to ? <Verdict ok>Right answer</Verdict> : sent === p.to && <Verdict ok={false}>Your pick</Verdict>}</button>
      ))}</div>
      <div className="under">
        <p role="status">{sent ? <><span className={ok ? 'good' : 'bad'}>{ok ? 'Right.' : 'Wrong address.'}</span> {clues.length ? <>{clues.map((c, i) => <span key={c}>{i > 0 && ' and '}<b lang="vi">{c}</b></span>)} {clues.length > 1 ? 'are' : 'is'} how you talk with {person}.</> : `This one is for ${person}.`} <Unchecked items={[item]} /></>
          : at === 0 && 'I have a pile of tapes and two people to send them to. Who is each one for?'}</p>
        {sent && <div className="actions"><button ref={onward} type="button" className="btn" onClick={next}>Continue</button>{item.audio && <Listen key={item.id} src={item.audio} auto label="Play it again" />}</div>}
      </div>
    </>
  )
}
