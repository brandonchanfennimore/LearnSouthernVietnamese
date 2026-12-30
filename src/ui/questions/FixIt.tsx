import { useState } from 'react'
import { useKeys } from '../keys.ts'
import { Icon } from '../Icon.tsx'
import type { QuestionProps } from './props.ts'
import { TypeAnswer } from './TypeAnswer.tsx'

const bare = (w: string) => w.replace(/[^\p{L}\p{M}\p{N}]/gu, '').toLowerCase()

/** Find the wrong word, then type the right one. */
export function FixIt({ q, phase, oneTry, onAnswer, onSkip }: QuestionProps) {
  const made = q.made!.type === 'fix-it' ? q.made! : null
  const words = made!.sentence.split(/\s+/), open = phase !== 'reveal'
  const [found, setFound] = useState(false)
  const choose = (i: number) => {
    if (!open || found || !words[i]) return
    if (bare(words[i]) === bare(made!.wrong)) setFound(true)
    else onAnswer(false, `“${bare(words[i])}” is fine here.`)
  }
  useKeys(open && !found, choose)
  return (
    <>
      <div className="bank" lang="vi">
        {words.map((w, i) => {
          const isWrong = bare(w) === bare(made!.wrong) && (found || !open)
          return <button key={i} type="button" className={`tile ${isWrong ? 'wrong' : ''}`} aria-disabled={!open || found} onClick={() => choose(i)}><kbd>{isWrong ? <Icon name="cross" size={18} /> : i + 1}</kbd>{w}</button>
        })}
      </div>
      {found && <TypeAnswer q={q} phase={phase} oneTry={oneTry} onAnswer={onAnswer} onSkip={onSkip} />}
    </>
  )
}
