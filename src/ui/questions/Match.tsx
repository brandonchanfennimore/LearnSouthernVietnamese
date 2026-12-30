import { useState } from 'react'
import { effect } from '../sfx.ts'
import { Icon } from '../Icon.tsx'
import { useKeys } from '../keys.ts'
import type { QuestionProps } from './props.ts'

/** Pick a word, then its meaning. Number keys go to whichever side is next. */
export function Match({ q, phase, oneTry, onAnswer }: QuestionProps) {
  const pairs = q.pairs!
  const [meanings] = useState(() => pairs.map(p => p[1]).sort((a, b) => a.localeCompare(b)))
  const [done, setDone] = useState<string[]>([])
  const [picked, setPicked] = useState<string | null>(null)
  /** In a boss fight one wrong pair is free, so five pairs do not hang on one slip. */
  const [slip, setSlip] = useState('')
  const open = phase !== 'reveal'
  const pickWord = (i: number) => { if (open && pairs[i] && !done.includes(pairs[i][0])) setPicked(pairs[i][0]) }
  const pickMeaning = (i: number) => {
    const pair = pairs.find(p => p[0] === picked)
    const doneMeaning = pairs.some(p => p[1] === meanings[i] && done.includes(p[0]))
    if (!open || !pair || !meanings[i] || doneMeaning) return
    setPicked(null)
    if (pair[1] !== meanings[i]) {
      const note = `“${pair[0]}” is not “${meanings[i]}”.`
      if (!oneTry || slip) return onAnswer(false, note)
      effect('bad')
      return setSlip(note)
    }
    setDone([...done, pair[0]])
    if (done.length + 1 === pairs.length) onAnswer(true)
  }
  useKeys(open, i => picked ? pickMeaning(i) : pickWord(i))
  // Finished pairs share a number, so the link is not shown by colour alone.
  const mark = (vi: string) => { const n = done.indexOf(vi); return n < 0 ? null : <><Icon name="tick" size={18} />{n + 1}</> }
  if (!open) return <dl className="pairs">{pairs.map(([vi, en]) => <div key={vi}><dt lang="vi">{vi}</dt><dd>{en}</dd></div>)}</dl>
  return (
    <>
    <div className="match">
      <div className="answers" role="group" aria-label="Words">
        {pairs.map(([vi], i) => <button key={vi} type="button" lang="vi" aria-pressed={picked === vi} aria-disabled={done.includes(vi)}
          className={`ans ${done.includes(vi) ? 'right' : ''}`} onClick={() => pickWord(i)}><kbd>{mark(vi) || (picked ? '' : i + 1)}</kbd>{vi}</button>)}
      </div>
      <div className="answers" role="group" aria-label="Meanings">
        {meanings.map((en, i) => {
          const m = mark(pairs.find(p => p[1] === en)![0])
          return <button key={en} type="button" aria-disabled={!picked || !!m} className={`ans ${m ? 'right' : ''}`} onClick={() => pickMeaning(i)}><kbd>{m || (picked ? i + 1 : '')}</kbd>{en}</button>
        })}
      </div>
    </div>
    {slip && <p role="status"><span className="bad">That slip was free.</span> {slip} The next one costs a heart.</p>}
    </>
  )
}
