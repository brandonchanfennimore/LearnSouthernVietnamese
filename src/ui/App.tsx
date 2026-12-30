import { useEffect, useRef, useState } from 'react'
import { isReady, type GameId } from '../game/games.ts'
import { isOpen, level, listenable, load, save, type Progress } from '../game/progress.ts'
import { BossFight } from './BossFight.tsx'
import { course } from './course.ts'
import { CourseMap } from './CourseMap.tsx'
import { Flashcards } from './Flashcards.tsx'
import { Game } from './Games.tsx'
import { HandsFree } from './HandsFree.tsx'
import { Icon } from './Icon.tsx'
import { Lesson } from './Lesson.tsx'
import { useNav } from './nav.ts'
import { AutoPlay } from './Listen.tsx'
import { Practice } from './Practice.tsx'
import { Settings } from './Settings.tsx'
import { clickEffect, effectsOn, setEffects } from './sfx.ts'
import { Unit } from './Unit.tsx'

export type Tab = 'learn' | 'cards' | 'games'
export type Screen =
  | { at: 'map' } | { at: 'listen' } | { at: 'unit'; unit: number; tab?: Tab } | { at: 'lesson'; id: string }
  | { at: 'cards'; unit: number; lesson?: string } | { at: 'game'; unit: number; game: GameId }
  | { at: 'boss'; unit: number } | { at: 'practice'; ids: string[]; back: Screen }

const readSound = () => { try { return localStorage.getItem('idsv.sound') !== 'off' } catch { return true } }

/** Whether a screen from the browser's history can still be shown with this save. */
function allowed(s: Screen, p: Progress): boolean {
  if (s.at === 'lesson') return isOpen(p, course, { lesson: s.id })
  if (s.at === 'boss') return isOpen(p, course, { boss: s.unit })
  if (s.at === 'game') return isReady(course, s.unit, p.lessons, s.game)
  if (s.at === 'cards') return course.lessons.some(l => l.unit === s.unit && p.lessons.includes(l.id) && (!s.lesson || l.id === s.lesson))
  if (s.at === 'listen') return listenable(p, course).length > 0
  return s.at === 'map' || s.at === 'practice' || s.at === 'unit' && course.lessons.some(l => l.unit === s.unit)
}

export function App() {
  const [start] = useState(() => {
    try { return load(localStorage, course.sample) } catch { return load({} as Storage) }
  })
  const [progress, setProgress] = useState(start.progress)
  const [warning, setWarning] = useState(start.warning)
  const [sound, setSound] = useState(readSound)
  const [effects, showEffects] = useState(effectsOn)
  const [screen, go] = useNav(s => allowed(s, progress))
  const [settings, showSettings] = useState(false)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    scrollTo(0, 0)
    // A screen that already put focus somewhere useful keeps it.
    if (!main.current?.contains(document.activeElement)) main.current?.focus({ preventScroll: true })
  }, [screen])

  useEffect(() => {
    document.addEventListener('click', clickEffect)
    return () => document.removeEventListener('click', clickEffect)
  }, [])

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
    <AutoPlay value={sound}>
      <header className="bar px">
        <button className="plain" onClick={() => go({ at: 'map' })}>LearnSouthernVietnamese</button>
        <span className="stats">
          <span>Level {level(progress.xp)}</span>
          <span>{progress.xp} XP</span>
          <span>{progress.streak.count} day streak</span>
          <span className="icons">
          <button className="icon" aria-label="Sound effects" aria-pressed={effects} onClick={() => { setEffects(!effects); showEffects(!effects) }}><Icon name={effects ? 'sound' : 'muted'} /></button>
          <button className="icon" aria-label="Settings" aria-haspopup="dialog" onClick={() => showSettings(true)}><Icon name="gear" /></button>
          </span>
        </span>
      </header>
      {warning && <p className="warning" role="alert">{warning}</p>}
      <main ref={main} tabIndex={-1}>
        {screen.at === 'map' && <CourseMap progress={progress} go={go} />}
        {screen.at === 'unit' && <Unit n={screen.unit} tab={screen.tab} progress={progress} go={go} />}
        {screen.at === 'lesson' && <Lesson key={screen.id} id={screen.id} progress={progress} update={update} go={go} />}
        {screen.at === 'cards' && <Flashcards unit={screen.unit} lesson={screen.lesson} progress={progress} update={update} go={go} />}
        {screen.at === 'game' && <Game unit={screen.unit} game={screen.game} progress={progress} update={update} go={go} />}
        {screen.at === 'boss' && <BossFight unit={screen.unit} progress={progress} update={update} go={go} />}
        {screen.at === 'practice' && <Practice ids={screen.ids} progress={progress} update={update} back={screen.back} go={go} />}
        {screen.at === 'listen' && <HandsFree items={listenable(progress, course)} onBack={() => go({ at: 'map' })} />}
      </main>
      <Settings open={settings} onClose={() => showSettings(false)} progress={progress} update={update} sound={sound} setSound={toggleSound} />
    </AutoPlay>
  )
}
