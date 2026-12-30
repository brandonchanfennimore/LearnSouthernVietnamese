import { useState } from 'react'
import { useKeys } from '../keys.ts'
import { Listen } from '../Listen.tsx'
import { ToneChoice, Verdict } from '../Marks.tsx'
import type { QuestionProps } from './props.ts'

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
          <button key={o} type="button" lang={q.type === 'real-talk' || q.type === 'hear-it' ? undefined : 'vi'} onClick={() => choose(i)} aria-disabled={!open || wrong.includes(i)}
            className={`ans ${!open && i === q.answer ? 'right' : wrong.includes(i) ? 'wrong' : open ? '' : 'rest'}`}>
            <kbd>{i + 1}</kbd>
            {q.type === 'tone-catch' || q.type === 'tone-pair' ? o.split(' + ').map((t, n) => <ToneChoice key={n} tone={t} />) : o}
            {!open && i === q.answer ? <Verdict ok>Right answer</Verdict> : wrong.includes(i) && <Verdict ok={false}>Not this one</Verdict>}
          </button>
        ))}
      </div>
    </>
  )
}
