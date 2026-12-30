import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { lines, toneOf } from '../../game/games.ts'
import { pitchPath, readTone, type Point, type Shape } from '../../shared/pitch.ts'
import { Listen } from '../Listen.tsx'
import { effect } from '../sfx.ts'
import { add, type GameProps } from './kit.ts'

const DOES: Record<Shape, string> = { ngang: 'stays level', sắc: 'goes up', huyền: 'falls', hỏi: 'dips, then climbs', nặng: 'goes very low' }
const NAME: Record<Shape, string> = { ngang: 'ngang', sắc: 'sắc', huyền: 'huyền', hỏi: 'hỏi and ngã', nặng: 'nặng' }
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
const LEFT = 2, RIGHT = 46

/** Hear a word and draw what the voice did, with the mouse, a finger or the arrow keys. */
export function VoiceLine({ items, onDone, onMood, onStep, onTally }: GameProps) {
  const [words] = useState(() => lines(items, Math.random))
  const [at, setAt] = useState(0)
  const [line, setLine] = useState<Point[]>([])
  const [note, setNote] = useState<{ tone: Shape | null; ok: boolean } | null>(null)
  const [tries, setTries] = useState(0)
  const [clean, setClean] = useState<string[]>([])
  const [missed, setMissed] = useState<string[]>([])
  useEffect(() => onTally(clean, missed), [clean, missed])
  const chart = useRef<SVGSVGElement>(null), drawing = useRef(false), live = useRef<Point[]>([]), onward = useRef<HTMLButtonElement>(null)
  const word = words[at], tone = toneOf(word), over = !!note && (note.ok || tries > 1)
  useEffect(() => { onStep(at, words.length); chart.current?.focus({ preventScroll: true }) }, [at])
  useEffect(() => { if (over) onward.current?.focus({ preventScroll: true }) }, [over])

  const show = (l: Point[]) => { live.current = l; setLine(l) }
  const judge = () => {
    const got = readTone(live.current), ok = got === tone
    drawing.current = false
    if (!got) return setNote({ tone: null, ok: false })
    setNote({ tone: got, ok })
    setTries(tries + 1)
    effect(ok ? 'good' : 'bad'); onMood(ok ? 'good' : 'bad')
    if (ok && !tries) setClean(add(clean, word.id))
    if (!ok && tries) setMissed(add(missed, word.id))
  }
  const spot = (e: PointerEvent): Point => {
    const b = chart.current!.getBoundingClientRect()
    return [clamp((e.clientX - b.left) / b.width * 48, LEFT, RIGHT), clamp((e.clientY - b.top) / b.height * 26, 1, 25)]
  }
  const down = (e: PointerEvent) => {
    if (over) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = true; setNote(null); onMood('idle'); show([spot(e)])
  }
  const move = (e: PointerEvent) => {
    if (!drawing.current) return
    const p = spot(e)
    // A voice only moves forward in time.
    if (p[0] > live.current.at(-1)![0]) show([...live.current, p])
  }
  const key = (e: KeyboardEvent) => {
    if (over) return
    const turn = { ArrowUp: -4, ArrowDown: 4, ArrowRight: 0 }[e.key]
    if (turn !== undefined) {
      e.preventDefault()
      const from: Point[] = note || !live.current.length ? [[4, 13]] : live.current, [x, y] = from.at(-1)!
      setNote(null); onMood('idle')
      show([...from, [clamp(x + 5, LEFT, RIGHT), clamp(y + turn, 2, 24)]])
    } else if (e.key === 'Backspace') { e.preventDefault(); show(live.current.slice(0, -1)) }
    else if (e.key === 'Enter' && live.current.length && !note) { e.preventDefault(); judge() }
  }
  const next = () => {
    onMood('idle')
    if (at + 1 === words.length) return onDone({ score: clean.length, of: words.length, clean, missed })
    setAt(at + 1); show([]); setNote(null); setTries(0)
  }
  return (
    <>
      <svg ref={chart} className="chart" viewBox="0 0 48 26" role="application" tabIndex={0} aria-label="Pitch chart. Draw from left to right, or press the up, down and right arrows, then Enter."
        onPointerDown={down} onPointerMove={move} onPointerUp={() => { if (drawing.current) judge() }} onPointerCancel={() => { drawing.current = false; show([]) }} onKeyDown={key}>
        {[3, 8, 13, 18, 23].map(y => <path key={y} d={`M2 ${y}H46`} stroke="var(--line)" strokeWidth=".2" />)}
        <text x="2" y="2.2">high</text><text x="2" y="25.6">low</text>
        {!line.length && <text x="24" y="14" textAnchor="middle" className="chart-hint">Draw here, left to right</text>}
        {over && <path d={pitchPath(tone)} pathLength={1} className="drawn" fill="none" stroke="var(--accent)" strokeWidth="1.6" />}
        {line.length > 0 && <polyline points={line.map(p => p.join()).join(' ')} fill="none" stroke="var(--text)" strokeWidth=".9" />}
      </svg>
      <div className="under">
        <Listen key={at} src={word.audio!} auto label="Play it again" onSkip={next} />
        <p role="status">
          {!note ? at === 0 && 'Draw what the voice does over the word. Arrow keys and Enter work too.'
            : !note.tone ? 'Too short to read. Draw all the way across.'
              : over ? <><span className={note.ok ? 'good' : 'bad'}>{note.ok ? 'Right.' : 'Not this time.'}</span> <b lang="vi">{word.vi}</b>, {word.en}: the voice {DOES[tone]}. That is <span lang="vi">{NAME[tone]}</span>.</>
                : <><span className="bad">Not quite.</span> Your line {DOES[note.tone]}. Play it again and draw once more.</>}
        </p>
        {over && <button ref={onward} type="button" className="btn" onClick={next}>Continue</button>}
      </div>
    </>
  )
}
