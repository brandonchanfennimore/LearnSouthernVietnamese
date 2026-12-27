import { isOpen, type Progress } from '../game/progress.ts'
import type { Screen } from './App.tsx'
import { course } from './course.ts'
import { LessonPath, type Space } from './LessonPath.tsx'
import { Scene } from './Scene.tsx'
import { unitOf } from './units.ts'

export function Unit({ n, progress, go }: { n: number; progress: Progress; go: (s: Screen) => void }) {
  const unit = unitOf(n), bossOpen = isOpen(progress, course, { boss: n }), beaten = progress.bosses.includes(n)
  const spaces: Space[] = course.lessons.filter(l => l.unit === n).map((l, i) => {
    const done = progress.lessons.includes(l.id), open = isOpen(progress, course, { lesson: l.id })
    return { id: l.id, title: l.title, label: `Lesson ${i + 1}`, state: done ? 'done' : open ? 'next' : 'locked', action: done ? 'Play again' : 'Start', onGo: () => go({ at: 'lesson', id: l.id }) }
  })
  spaces.push({ id: 'boss', title: `Beat ${unit.name}`, label: 'Boss', state: beaten ? 'done' : bossOpen ? 'next' : 'locked', action: beaten ? 'Fight again' : 'Fight', boss: unit.teacher, onGo: () => go({ at: 'boss', unit: n }) })
  return (
    <>
      <section className="hero short">
        <Scene world="mekong" />
        <div className="copy"><h1>{unit.title}</h1><p>Unit {n} of 8, with {unit.name}</p></div>
      </section>
      <LessonPath spaces={spaces} />
      <button className="btn second below" onClick={() => go({ at: 'map' })}>Back to all units</button>
    </>
  )
}
