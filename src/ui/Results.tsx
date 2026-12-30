import { useEffect, useRef, type ReactNode } from 'react'
import { lotus } from '../art/path.ts'
import type { Item } from '../shared/types.ts'
import { Art } from './Art.tsx'
import type { TeacherId } from '../art/teachers.ts'
import { level, type Progress } from '../game/progress.ts'
import { Unchecked } from './Ask.tsx'
import { itemOf } from './course.ts'
import { Listen } from './Listen.tsx'
import { effect } from './sfx.ts'
import { Talk } from './Talk.tsx'

const LOTUS = lotus()

export function Results({ title, who, mood = 'good', lost = false, says, news, canSay = [], before, after, missed, heard = [], children }: {
  title: string; who: TeacherId; mood?: 'good' | 'bad'; lost?: boolean; says?: string; news?: string; canSay?: Item[]; before: Progress; after: Progress; missed: string[]; heard?: { vi: string; note: string }[]; children: ReactNode
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
    effect(lost ? 'lose' : level(after.xp) > level(before.xp) ? 'level' : 'win')
  }, [])
  const gained = after.xp - before.xp, words = missed.map(itemOf).filter(i => !!i)
  return (
    <div className="narrow">
      <Talk who={who} mood={mood} says={title}>
          {canSay.length > 0 && <div className="prize" aria-hidden="true">{[0, 1, 2].map(n => <Art key={n} of={LOTUS} />)}</div>}
          <h1 ref={heading} tabIndex={-1} className="plain-focus">{title}</h1>
          {says && <p className="speech">{says}</p>}
          <p className="px big">{gained > 0 && `+${gained} XP, `}{after.streak.count} day streak</p>
          {level(after.xp) > level(before.xp) && <p className="px big good">You reached level {level(after.xp)}</p>}
          {news && <p>{news}</p>}
      {canSay.length > 0 && (
        <>
          <h2>Say one of these tonight</h2>
          <ul className="words">{canSay.map(i => <li key={i.id}><span className="vi" lang="vi">{i.vi}</span> <span>{i.en}</span>{i.audio && <Listen src={i.audio} />}</li>)}</ul>
        </>
      )}
      {words.length > 0 && (
        <>
          <h2>Worth another look</h2>
          <ul className="words">{words.map(i => <li key={i.id}><span className="vi" lang="vi">{i.vi}</span> <span>{i.en} <Unchecked items={[i]} /></span>{i.audio && <Listen src={i.audio} />}</li>)}</ul>
        </>
      )}
      {heard.length > 0 && (
        <>
          <h2>You may also hear</h2>
          <ul className="words">{heard.map(h => <li key={h.vi}><span className="vi" lang="vi">{h.vi}</span> <span>{h.note}</span></li>)}</ul>
        </>
      )}
      <div className="actions">{children}</div>
      </Talk>
    </div>
  )
}
