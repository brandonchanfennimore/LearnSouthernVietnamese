import { isOpen, type Progress } from '../game/progress.ts'
import type { Screen, Tab } from './App.tsx'
import { River } from './Art.tsx'
import { course } from './course.ts'
import { DeckList } from './Flashcards.tsx'
import { GameList } from './Games.tsx'
import { LessonPath, type Space } from './LessonPath.tsx'
import { Scene } from './Scene.tsx'
import { unitOf } from './units.ts'

const TABS: [Tab, string][] = [['learn', 'Learn'], ['cards', 'Flashcards'], ['games', 'Games']]

export function Unit({ n, tab = 'learn', progress, go }: { n: number; tab?: Tab; progress: Progress; go: (s: Screen) => void }) {
  const unit = unitOf(n), bossOpen = isOpen(progress, course, { boss: n }), beaten = progress.bosses.includes(n)
  const spaces: Space[] = course.lessons.filter(l => l.unit === n).map((l, i) => {
    const done = progress.lessons.includes(l.id), open = isOpen(progress, course, { lesson: l.id })
    return { id: l.id, title: l.title, label: `Lesson ${i + 1}`, state: done ? 'done' : open ? 'next' : 'locked', action: done ? 'Play again' : 'Start', onGo: () => go({ at: 'lesson', id: l.id }) }
  })
  spaces.push({ id: 'boss', title: `Beat ${unit.name}`, label: 'Boss', state: beaten ? 'done' : bossOpen ? 'next' : 'locked', action: beaten ? 'Fight again' : 'Fight', boss: unit.teacher, onGo: () => go({ at: 'boss', unit: n }) })
  const next = spaces.find(s => s.state === 'next')
  return (
    <>
      <section className="hero">
        <Scene world="mekong" far className="scene horizon" />
        <div className="copy"><h1>{unit.title}</h1><p>Unit {n} of 8, with {unit.name}</p>
          <nav className="modes" aria-label={`Unit ${n}`}>
            {TABS.map(([id, label]) => <button key={id} type="button" className="btn second" aria-current={tab === id ? 'page' : undefined} onClick={() => go({ at: 'unit', unit: n, tab: id })}>{label}</button>)}
          </nav>
          <div className="hero-actions">
            {tab === 'learn' && next && <button className="btn" onClick={next.onGo}>{next.action}: {next.title}</button>}
            <button className="btn second" onClick={() => go({ at: 'map' })}>All units</button>
          </div>
        </div>
      </section>
      {tab === 'learn' ? <LessonPath spaces={spaces} /> : (
        <River><div className="dock">{tab === 'cards' ? <DeckList unit={n} progress={progress} go={go} /> : <GameList unit={n} progress={progress} go={go} />}</div></River>
      )}
    </>
  )
}
