import { useEffect, useMemo, useRef, useState } from 'react'
import { shuffle } from '../../game/questions.ts'
import type { Reply, Turn } from '../../shared/types.ts'
import { useKeys } from '../keys.ts'
import { Icon } from '../Icon.tsx'
import type { QuestionProps } from './props.ts'

export function DinnerTable({ q, phase, onAnswer }: QuestionProps) {
  const made = q.made!.type === 'dinner-table' ? q.made! : null
  const [said, setSaid] = useState<{ turn: Turn; reply: Reply }[]>([])
  const [at, setAt] = useState<string | null>(made!.start)
  const [waiting, setWaiting] = useState(false)
  const onward = useRef<HTMLButtonElement>(null)
  const open = phase !== 'reveal', turn = at === null ? null : made!.turns[at]
  const replies = useMemo(() => turn ? shuffle(turn.replies, Math.random) : [], [turn, said.length === 0])

  // A second try starts the dinner over.
  useEffect(() => { if (phase === 'retry') { setSaid([]); setAt(made!.start); setWaiting(false) } }, [phase])
  useEffect(() => { if (waiting) onward.current?.focus() }, [waiting])

  const say = (i: number) => {
    if (!open || waiting || !turn || !replies[i]) return
    setSaid([...said, { turn, reply: replies[i] }])
    setWaiting(true)
  }
  const go = () => {
    const last = said.at(-1)!.reply
    if (last.next !== null) { setAt(last.next); return setWaiting(false) }
    const ok = said.every(s => s.reply.ok)
    onAnswer(ok, ok ? '' : 'Dinner went on, but at least one reply was off.')
  }
  useKeys(open && !waiting, say)
  const speech = (t: Turn) => <p><b lang="vi">{t.who === 'cha' ? 'Cha' : 'Mẹ'}:</b> <span lang="vi">{t.line}</span> <span className="dim">{t.en}</span></p>
  return (
    <div className="dinner" role="log">
      {said.map((s, i) => (
        <div key={i}>{speech(s.turn)}<p className="mine" lang="vi">{s.reply.vi}</p><p className={s.reply.ok ? 'good' : 'bad'}><Icon name={s.reply.ok ? 'tick' : 'cross'} size={18} /> {s.reply.reaction}</p></div>
      ))}
      {open && !waiting && turn && (
        <>
          {speech(turn)}
          <div className="answers">{replies.map((r, i) => <button key={r.vi} type="button" lang="vi" className="ans" onClick={() => say(i)}><kbd>{i + 1}</kbd>{r.vi}</button>)}</div>
        </>
      )}
      {open && waiting && <div><button ref={onward} type="button" className="btn" onKeyDown={e => { if (e.repeat) e.preventDefault() }} onClick={go}>{said.at(-1)!.reply.next === null ? 'Finish dinner' : 'Go on'}</button></div>}
    </div>
  )
}
