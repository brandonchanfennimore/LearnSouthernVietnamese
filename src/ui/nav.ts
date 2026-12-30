import { useEffect, useRef, useState } from 'react'
import type { Screen } from './App.tsx'
import { sure } from './sure.ts'

/** What has to happen before a screen goes away: ask when something would be lost, save what was answered. */
interface Exit { ask?: [question: string, yes: string, no: string]; save?(): void }
let exit: Exit | null = null
/** Every way out goes through this: the Leave button, the game's name, the browser's Back button and a reload. */
export const useExit = (e: Exit | null) => useEffect(() => { exit = e; return () => { exit = null } })

async function leave(): Promise<boolean> {
  if (exit?.ask && !await sure(...exit.ask)) return false
  const { save } = exit ?? {}
  exit = null
  save?.()
  return true
}

interface Entry { screen: Screen; from: Screen | null }
const MAP: Screen = { at: 'map' }
const name = (s: Screen) => JSON.stringify(s.at === 'unit' ? { at: s.at, unit: s.unit, tab: s.tab ?? 'learn' } : s)
const isPlace = (s: Screen) => s.at === 'map' || s.at === 'unit'

/** Finished lessons reload to their unit instead of starting over. */
export const reloadTo = (screen: Screen) => history.replaceState({ ...history.state, screen }, '')

/** The screen, kept in the browser's history. Lessons and games are not kept, so Back never drops you into a finished one. */
export function useNav(allowed: (s: Screen) => boolean): [Screen, (to: Screen) => void] {
  const latest = useRef(allowed)
  latest.current = allowed
  const check = (s?: Screen) => s && latest.current(s) ? s : MAP
  const [screen, show] = useState<Screen>(() => check(history.state?.screen))
  const entry = useRef<Entry>({ screen, from: history.state?.from ?? null }), stepping = useRef(false), asking = useRef(false)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    history.replaceState(entry.current, '')
    const land = () => {
      const s = check(history.state?.screen)
      entry.current = { screen: s, from: history.state?.from ?? null }
      show(s)
    }
    const pop = async () => {
      if (stepping.current) { stepping.current = false; return land() }
      if (asking.current) return
      asking.current = true
      const ok = await leave()
      asking.current = false
      if (ok) land()
      else history.pushState(entry.current, '')
    }
    const save = () => exit?.save?.()
    addEventListener('popstate', pop)
    addEventListener('pagehide', save)
    return () => { removeEventListener('popstate', pop); removeEventListener('pagehide', save) }
  }, [])

  const go = async (to: Screen) => {
    if (asking.current) return
    asking.current = true
    const ok = await leave()
    asking.current = false
    if (!ok) return
    const now = entry.current
    if (now.from && name(now.from) === name(to)) { stepping.current = true; return history.back() }
    const replace = !isPlace(now.screen) || now.screen.at === to.at
    entry.current = { screen: to, from: replace ? now.from : now.screen }
    if (replace) history.replaceState(entry.current, '')
    else history.pushState(entry.current, '')
    show(to)
  }
  return [screen, to => void go(to)]
}
