import { useState } from 'react'
import { useKeys } from '../keys.ts'
import { Listen } from '../Listen.tsx'
import type { QuestionProps } from './props.ts'

/** Line drawings of the five Saigon tones, from low (24) to high (0). */
const SHAPES: Record<string, string> = {
  ngang: 'M4 9H44', sắc: 'M4 16Q28 15 44 2', huyền: 'M4 14Q24 16 44 22', 'hỏi / ngã': 'M4 12Q22 32 44 5', nặng: 'M4 14Q22 26 34 21L44 16',
}

export function Choice({ q, phase, onAnswer, onSkip }: QuestionProps) {
  const [wrong, setWrong] = useState<number[]>([])
  const open = phase !== 'reveal'
  const choose = (i: number) => {
    if (!open || i >= q.options!.length || wrong.includes(i)) return
    if (i === q.answer) return onAnswer(true)
    setWrong([...wrong, i])
    const whos = q.made?.type === 'whos-here' && q.made.options.find(o => o.vi === q.options![i])
    onAnswer(false, whos ? whos.why : undefined)
  }
  useKeys(open, choose)
  return (
    <>
      {q.audio && <Listen src={q.audio} auto onSkip={open ? onSkip : undefined} />}
      {/* Sound alone first, then with the words written out, then the meaning. */}
      {q.type === 'hear-it' && phase === 'retry' && <p className="vi" lang="vi">{q.vi}</p>}
      <div className="answers">
        {q.options!.map((o, i) => (
          <button key={o} type="button" lang={q.type === 'real-talk' || q.type === 'hear-it' ? undefined : 'vi'} onClick={() => choose(i)} disabled={!open || wrong.includes(i)}
            className={`ans ${!open && i === q.answer ? 'right' : wrong.includes(i) ? 'wrong' : ''}`}>
            <kbd>{i + 1}</kbd>
            {q.type === 'tone-catch' && <svg width="48" height="26" aria-hidden="true"><path d={SHAPES[o]} fill="none" stroke="currentColor" strokeWidth="4" /></svg>}
            {o}
          </button>
        ))}
      </div>
    </>
  )
}
