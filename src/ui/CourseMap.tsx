import { useEffect, useState, useSyncExternalStore } from 'react'
import { TEACHERS, type TeacherId } from '../art/teachers.ts'
import { dueItems, isOpen, listenable, type Progress } from '../game/progress.ts'
import { today } from '../game/review.ts'
import type { Item } from '../shared/types.ts'
import type { Screen } from './App.tsx'
import { course } from './course.ts'
import { isSpeaking, play, stopPlaying, watchSpeaking } from './play.ts'
import { Scene } from './Scene.tsx'
import { Sprite } from './Sprite.tsx'
import { UNITS, unitOf } from './units.ts'

/** The teacher on the home screen. Press him and he plays a line from a finished lesson. Only lines a native speaker has checked. */
function Teacher({ who, name, lines }: { who: TeacherId; name: string; lines: Item[] }) {
  const speaking = useSyncExternalStore(watchSpeaking, isSpeaking)
  const [line, setLine] = useState<Item | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => stopPlaying, [])
  if (!lines.length) return <Sprite who={who} box={240} />
  const next = async () => {
    const others = lines.filter(l => l !== line), pick = others[Math.floor(Math.random() * others.length)] ?? lines[0]
    setLine(pick)
    setFailed(await play(pick.audio!) === 'failed')
  }
  return (
    <>
      <div role="status">{line && <p className="line"><span className="vi" lang="vi">{line.vi}</span> {line.en}{failed && ' This recording won’t play.'}</p>}</div>
      <span className="listen"><button type="button" className="tape-player" aria-label={`Hear a line you know from ${name}`} title="Hear a line you know" onClick={() => void next()}><Sprite who={who} box={240} talking={speaking} /></button></span>
    </>
  )
}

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
        <div className="guide"><Teacher who={here.teacher} name={here.name} lines={listenable(progress, course).filter(i => i.checked)} /></div>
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
