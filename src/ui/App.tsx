import { useEffect, useRef, useState } from 'react'
import data from '../generated/course.json'
import { level, load, save, type Progress } from '../game/progress.ts'
import type { Course } from '../shared/types.ts'
import { CourseMap } from './CourseMap.tsx'
import { Settings } from './Settings.tsx'
import { Unit } from './Unit.tsx'

export const course = data as unknown as Course

export type Screen =
  | { at: 'map' } | { at: 'settings' } | { at: 'unit'; unit: number } | { at: 'lesson'; id: string }
  | { at: 'boss'; unit: number } | { at: 'practice'; ids: string[]; back: Screen }

const readSound = () => { try { return localStorage.getItem('idsv.sound') !== 'off' } catch { return true } }

export function App() {
  const [start] = useState(() => {
    try { return load(localStorage, course.sample) } catch { return load({} as Storage) }
  })
  const [progress, setProgress] = useState(start.progress)
  const [warning, setWarning] = useState(start.warning)
  const [sound, setSound] = useState(readSound)
  const [screen, go] = useState<Screen>({ at: 'map' })
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    scrollTo(0, 0)
    main.current?.focus()
  }, [screen])

  const update = (p: Progress) => {
    setProgress(p)
    let problem: string | null
    try { problem = save(localStorage, p, course.sample) } catch { problem = save({} as Storage, p) }
    setWarning(problem)
  }
  const toggleSound = (on: boolean) => {
    setSound(on)
    try { localStorage.setItem('idsv.sound', on ? 'on' : 'off') } catch { /* the choice lasts until the page closes */ }
  }

  return (
    <>
      <header className="bar px">
        <button className="plain" onClick={() => go({ at: 'map' })}>idontspeakvietnamese</button>
        <span className="stats">
          <span>Level {level(progress.xp)}</span>
          <span>{progress.xp} XP</span>
          <span>{progress.streak.count} day streak</span>
          <button className="plain" onClick={() => go({ at: 'settings' })}>Settings</button>
        </span>
      </header>
      {warning && <p className="warning" role="alert">{warning}</p>}
      <main ref={main} tabIndex={-1}>
        {screen.at === 'map' && <CourseMap progress={progress} go={go} />}
        {screen.at === 'unit' && <Unit n={screen.unit} progress={progress} go={go} />}
        {screen.at === 'settings' && <Settings progress={progress} update={update} sound={sound} setSound={toggleSound} />}
      </main>
    </>
  )
}
