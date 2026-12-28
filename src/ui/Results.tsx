import { useEffect, useRef, type ReactNode } from 'react'
import type { TeacherId } from '../art/teachers.ts'
import { level, type Progress } from '../game/progress.ts'
import { Unchecked } from './Ask.tsx'
import { itemOf } from './course.ts'
import { Listen } from './Listen.tsx'
import { effect } from './sfx.ts'
import { Talk } from './Talk.tsx'

export function Results({ title, who, mood = 'good', lost = false, says, before, after, missed, heard = [], children }: {
  title: string; who: TeacherId; mood?: 'good' | 'bad'; lost?: boolean; says?: string; before: Progress; after: Progress; missed: string[]; heard?: { vi: string; note: string }[]; children: ReactNode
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
          <h1 ref={heading} tabIndex={-1} className="plain-focus">{title}</h1>
          {says && <p className="speech">{says}</p>}
          <p className="px big">{gained > 0 && `+${gained} XP, `}{after.streak.count} day streak</p>
          {level(after.xp) > level(before.xp) && <p className="px big good">You reached level {level(after.xp)}</p>}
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
