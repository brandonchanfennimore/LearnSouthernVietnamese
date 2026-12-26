import { useSyncExternalStore } from 'react'

const query = matchMedia('(prefers-reduced-motion: reduce)')
const watch = (fn: () => void) => {
  query.addEventListener('change', fn)
  return () => query.removeEventListener('change', fn)
}
/** True when the Mac asks for less movement. Follows the setting live. */
export const useStill = (): boolean => useSyncExternalStore(watch, () => query.matches)
