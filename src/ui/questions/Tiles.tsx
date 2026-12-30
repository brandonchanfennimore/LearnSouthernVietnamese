import { useRef, useState } from 'react'
import { checkAnswer } from '../../shared/vi.ts'
import { useKeys } from '../keys.ts'
import { hintFor, noteFor } from '../play.ts'
import type { QuestionProps } from './props.ts'

export function Tiles({ q, phase, oneTry, onAnswer }: QuestionProps) {
  const [placed, setPlaced] = useState<number[]>([])
  const row = useRef<HTMLDivElement>(null)
  const open = phase !== 'reveal'
  const add = (i: number) => { if (open && i < q.tiles!.length && !placed.includes(i)) setPlaced([...placed, i]) }
  const check = () => {
    if (!placed.length) return
    const mark = checkAnswer(placed.map(i => q.tiles![i]).join(' '), q.vi!, q.accept)
    // Nothing was typed here, so point at the word and leave tones out of it.
    onAnswer(mark.ok, mark.ok ? '' : (oneTry || phase === 'retry' ? noteFor : hintFor)({ ok: false, kind: 'letters', index: mark.index }, q, false))
  }
  useKeys(open, add, check)
  return (
    <>
      <div ref={row} tabIndex={-1} className="row" lang="vi" role="group" aria-label="Your sentence">
        {placed.map(i => <button key={i} type="button" className="tile" disabled={!open} aria-label={`Take out ${q.tiles![i]}`}
          onClick={() => { setPlaced(placed.filter(p => p !== i)); row.current?.focus() }}>{q.tiles![i]}</button>)}
      </div>
      <div className="bank" lang="vi">
        {q.tiles!.map((t, i) => <button key={i} type="button" className="tile" aria-disabled={!open || placed.includes(i)} onClick={() => add(i)}><kbd>{i + 1}</kbd>{t}</button>)}
      </div>
      {open && <div><button type="button" className="btn" disabled={!placed.length} onClick={check}>Check</button></div>}
    </>
  )
}
