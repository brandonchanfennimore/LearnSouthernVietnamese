import { useSyncExternalStore } from 'react'

const KEY = 'idsv.still'
const query = matchMedia('(prefers-reduced-motion: reduce)')
const watchers = new Set<() => void>()
let still = (() => { try { return localStorage.getItem(KEY) === 'on' } catch { return false } })()
const mark = () => document.documentElement.classList.toggle('still', still)
mark()
const watch = (fn: () => void) => {
  query.addEventListener('change', fn)
  watchers.add(fn)
  return () => { query.removeEventListener('change', fn); watchers.delete(fn) }
}
export function setStill(on: boolean) {
  still = on
  mark()
  try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* the choice lasts until the page closes */ }
  for (const w of watchers) w()
}
/** The player's own choice, from Settings. */
export const useStillChoice = (): boolean => useSyncExternalStore(watch, () => still)
/** True when the player or the Mac asks for less movement. Follows both live. */
export const useStill = (): boolean => useSyncExternalStore(watch, () => still || query.matches)
