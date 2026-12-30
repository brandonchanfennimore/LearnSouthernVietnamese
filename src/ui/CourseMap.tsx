import { TEACHERS } from '../art/teachers.ts'
import { dueItems, isOpen, listenable, type Progress } from '../game/progress.ts'
import { today } from '../game/review.ts'
import type { Screen } from './App.tsx'
import { course } from './course.ts'
import { Scene } from './Scene.tsx'
import { Sprite } from './Sprite.tsx'
import { UNITS, unitOf } from './units.ts'

export function CourseMap({ progress, go }: { progress: Progress; go: (s: Screen) => void }) {
  const next = course.lessons.find(l => !progress.lessons.includes(l.id) && isOpen(progress, course, { lesson: l.id }))
  const boss = UNITS.find(u => !progress.bosses.includes(u.n) && isOpen(progress, course, { boss: u.n }))
  const here = unitOf(boss?.n ?? next?.unit ?? 1)

  const due = dueItems(progress, course, today())

  return (
    <>
      <section className="hero">
        <Scene world="mekong" />
        <div className="copy">
          <h1>{here.title}</h1>
          <p>Unit {here.n} of 8, with {here.name}{course.sample && '. Sample lessons'}</p>
          {boss ? <button className="btn" onClick={() => go({ at: 'boss', unit: boss.n })}>Face {boss.name}</button>
            : next ? <button className="btn" onClick={() => go({ at: 'lesson', id: next.id })}>{progress.lessons.length ? 'Continue' : 'Start'}: {next.title}</button>
              : <>
                <p>You have finished everything so far.</p>
                {due.length ? <button className="btn" onClick={() => go({ at: 'practice', ids: due, back: { at: 'map' } })}>Practice {due.length} due today</button>
                  : <button className="btn" onClick={() => go({ at: 'unit', unit: here.n, tab: 'games' })}>Play a game</button>}
              </>}
        </div>
        <div className="guide"><Sprite who={here.teacher} box={240} /></div>
      </section>
      <div className="page">
      {progress.lessons.length > 0 && <div className="today">
        <section>
          <h2>Review</h2>
          {due.length ? <><p>{due.length === 1 ? '1 word or sentence is' : `${due.length} words and sentences are`} due today.</p><button className="btn second" onClick={() => go({ at: 'practice', ids: due, back: { at: 'map' } })}>Practice</button></>
            : <p className="dim">Nothing to review today.</p>}
        </section>
        {listenable(progress, course).length > 0 && <section><h2>Listen</h2><p>Hear what you have learned while you do something else.</p><button className="btn second" onClick={() => go({ at: 'listen' })}>Listen hands-free</button></section>}
      </div>}
      <h2>Units</h2>
      <ul className="units">
        {UNITS.map(u => {
          const lessons = course.lessons.filter(l => l.unit === u.n)
          const done = lessons.filter(l => progress.lessons.includes(l.id)).length
          const open = lessons.length > 0 && (u.n === 1 || isOpen(progress, course, { lesson: lessons[0].id }))
          return (
            <li key={u.n}>
              <button className={open ? 'unit' : 'unit locked'} disabled={!open} onClick={() => go({ at: 'unit', unit: u.n })}>
                <span className="stage"><Sprite who={u.teacher} box={120} /></span>
                <span className="px big">{u.n}. {u.title}</span>
                <span className="dim">{u.name}, {TEACHERS[u.teacher].what.toLowerCase()}</span>
                <span className={progress.bosses.includes(u.n) ? 'good' : 'dim'}>
                  {!lessons.length ? 'Coming later' : !open ? 'Locked' : progress.bosses.includes(u.n) ? 'Beaten' : `${done} of ${lessons.length} lessons`}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      </div>
    </>
  )
}
