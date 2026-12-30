import { useEffect, useRef, useState } from 'react'
import { sameSound } from '../../shared/sounds.ts'
import { checkAnswer, shouldSubmit, toTelex } from '../../shared/vi.ts'
import { course } from '../course.ts'
import { Listen } from '../Listen.tsx'
import { hintFor, noteFor } from '../play.ts'
import type { QuestionProps } from './props.ts'

export const LEGEND = [['aw', 'ă'], ['aa', 'â'], ['ee', 'ê'], ['oo', 'ô'], ['ow', 'ơ'], ['uw', 'ư'], ['dd', 'đ'], ['s', 'sắc'], ['f', 'huyền'], ['r', 'hỏi'], ['x', 'ngã'], ['j', 'nặng']]

export function TypeAnswer({ q, phase, oneTry, onAnswer, onSkip }: QuestionProps) {
  const [text, setText] = useState('')
  const [hint, setHint] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const open = phase !== 'reveal'
  useEffect(() => { if (open) input.current?.focus() }, [phase])

  const submit = () => {
    if (!text.trim()) return
    const mark = checkAnswer(text, q.vi!, q.accept)
    if (!mark.ok && text.trim().toLowerCase() === toTelex(q.vi!) && toTelex(q.vi!) !== q.vi!.toLowerCase())
      return setHint('Those are the right keys, but your Vietnamese keyboard is off. Switch it on in the menu bar, then type it again.')
    setHint('')
    onAnswer(mark.ok, (oneTry || phase === 'retry' ? noteFor : hintFor)(mark, q, sameSound(text, q.vi!, course.merged)))
  }
  return (
    <>
      {q.audio && <Listen src={q.audio} auto onSkip={open ? onSkip : undefined} />}
      {q.meaning && <p className="dim">{q.meaning}</p>}
      <div className="typing">
        <input ref={input} value={text} onChange={e => setText(e.target.value)} readOnly={!open} aria-label="Your answer in Vietnamese" lang="vi"
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          onKeyDown={e => { if (open && !e.repeat && shouldSubmit(e.nativeEvent)) { e.preventDefault(); submit() } }} />
        {open && <button type="button" className="btn" onClick={submit} disabled={!text.trim()}>Check</button>}
      </div>
      {hint && <p role="alert">{hint}</p>}
      {open ? <p className="keys dim">{LEGEND.map(([k, v]) => <span key={k}><kbd>{k}</kbd> {v}</span>)}</p>
        : <p className="dim">Keys for <span lang="vi">{q.vi}</span>: <kbd>{toTelex(q.vi!)}</kbd></p>}
    </>
  )
}
