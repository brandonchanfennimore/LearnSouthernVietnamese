import { isOpen, type Progress } from '../game/progress.ts'
import type { Screen } from './App.tsx'
import { course } from './course.ts'
import { Scene } from './Scene.tsx'
import { Sprite } from './Sprite.tsx'
import { unitOf } from './units.ts'

export function Unit({ n, progress, go }: { n: number; progress: Progress; go: (s: Screen) => void }) {
  const unit = unitOf(n), bossOpen = isOpen(progress, course, { boss: n }), beaten = progress.bosses.includes(n)
  return (
    <>
      <section className="hero short">
        <Scene world="mekong" />
        <div className="copy"><h1>{unit.title}</h1><p>Unit {n} of 8, with {unit.name}</p></div>
        <div className="guide"><Sprite who={unit.teacher} box={180} /></div>
      </section>
      <ul className="rows">
        {course.lessons.filter(l => l.unit === n).map((l, i) => {
          const open = isOpen(progress, course, { lesson: l.id }), done = progress.lessons.includes(l.id)
          return (
            <li key={l.id}>
              <span><span className="n">Lesson {i + 1}</span>{l.title}</span>
              {open ? <button className={done ? 'btn second' : 'btn'} aria-label={`${done ? 'Play again' : 'Start'}: ${l.title}`} onClick={() => go({ at: 'lesson', id: l.id })}>{done ? 'Play again' : 'Start'}</button>
                : <span className="px dim lock">Locked</span>}
            </li>
          )
        })}
        <li>
          <span><span className="n">Boss</span>Beat {unit.name}</span>
          {bossOpen ? <button className={beaten ? 'btn second' : 'btn'} onClick={() => go({ at: 'boss', unit: n })}>{beaten ? 'Fight again' : 'Fight'}</button>
            : <span className="px dim lock">Locked</span>}
        </li>
      </ul>
      <button className="btn second" onClick={() => go({ at: 'map' })}>Back to all units</button>
    </>
  )
}
