import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { hops } from '../../game/games.ts'
import { pad } from '../../art/path.ts'
import { frog } from '../../art/toys.ts'
import { Art, riverTile } from '../Art.tsx'
import { useKeys } from '../keys.ts'
import { Listen } from '../Listen.tsx'
import { Hearts } from '../Hearts.tsx'
import { effect } from '../sfx.ts'
import { useStill } from '../still.ts'
import { add, type GameProps } from './kit.ts'

const FROG = frog(), PAD = pad('next', false), OLD = pad('done', false), SPLASHES = 3
const place = (col: number, row: number) => ({ '--col': col, '--row': row }) as CSSProperties

/** Hear a word, jump to the pad that says it. A wrong pad sinks. */
export function Hop({ items, course, onDone, onMood, onStep, onTally }: GameProps) {
  const [rows] = useState(() => hops(items, course, Math.random))
  const [at, setAt] = useState(0)
  /** The pad the frog sits on in each row it has crossed. */
  const [path, setPath] = useState<number[]>([])
  const [air, setAir] = useState(false)
  const [sunk, setSunk] = useState<number[]>([])
  const [splashes, setSplashes] = useState(0)
  const [clean, setClean] = useState<string[]>([])
  const [missed, setMissed] = useState<string[]>([])
  useEffect(() => onTally(clean, missed), [clean, missed])
  const [dry, setDry] = useState(0)
  const still = useStill(), landing = useRef(0)
  useEffect(() => () => clearTimeout(landing.current), [])
  useEffect(() => onStep(at, rows.length), [at])

  const row = rows[at], over = splashes >= SPLASHES
  const hop = (i: number) => {
    if (!row || over || air || !row.pads[i] || sunk.includes(i)) return
    if (row.pads[i] !== row.item) {
      effect('bad'); onMood('bad')
      setSunk([...sunk, i]); setSplashes(splashes + 1); setMissed(add(missed, row.item.id))
      return
    }
    effect('good'); onMood('good')
    const first = !sunk.length, score = dry + Number(first), right = first ? add(clean, row.item.id) : clean
    setDry(score); setClean(right); setPath([...path, i]); setAir(true)
    landing.current = window.setTimeout(() => {
      onMood('idle')
      if (at + 1 === rows.length) return onDone({ score, of: rows.length, clean: right.filter(id => !missed.includes(id)), missed })
      setAt(at + 1); setSunk([]); setAir(false)
    }, still ? 0 : 420)
  }
  useKeys(!over, hop)
  const crossed = air ? row : rows[at - 1], spot = air ? path.at(-1)! : at ? path[at - 1] : 1, wrong = row?.pads[sunk.at(-1)!]
  return (
    <>
      <div className="pond" style={{ backgroundImage: riverTile() }}>
        <span className="old-pad" style={place(at ? path[at - 1] : 1, 0)}><Art of={OLD} className="leaf" /></span>
        {row && <div key={at} className="pads">{row.pads.map((w, i) => (
          <button key={w.id} type="button" className={`hop-pad ${sunk.includes(i) ? 'sunk' : ''}`} style={place(i, 1)} aria-disabled={over || sunk.includes(i)} onClick={() => hop(i)}>
            <Art of={PAD} className="leaf" /><span className="tag" lang="vi"><kbd>{i + 1}</kbd>{w.vi}</span>
          </button>
        ))}</div>}
        <span className={`frog ${air ? 'air' : ''}`} style={place(spot, air ? 1 : 0)}><Art of={FROG} /></span>
        <Hearts left={SPLASHES - splashes} of={SPLASHES} />
      </div>
      <div className="under">
        {row && !over && <Listen key={at} src={row.item.audio!} auto label="Play it again" onSkip={() => { setSunk([]); setAt(at + 1); if (at + 1 === rows.length) onDone({ score: dry, of: rows.length, clean, missed }) }} />}
        <p role="status">{over ? <><span className="bad">Splash.</span> That was <b lang="vi">{row.item.vi}</b>, {row.item.en}. The river wins this one.</>
          : wrong ? <><span className="bad">Splash.</span> That pad says <b lang="vi">{wrong.vi}</b>, {wrong.en}.</>
            : crossed ? <><span className="good">Right.</span> <b lang="vi">{crossed.item.vi}</b>, {crossed.item.en}.</> : 'Listen, then jump to the pad that says it.'}</p>
        {over && <button type="button" className="btn" autoFocus onClick={() => onDone({ score: dry, of: rows.length, clean: clean.filter(id => !missed.includes(id)), missed, reached: at + 1 })}>Swim back</button>}
      </div>
    </>
  )
}
