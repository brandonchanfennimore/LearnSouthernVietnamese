import { useEffect, useRef } from 'react'

/** Number keys 1 to 9, and Enter when focus is not already on something that uses it. */
export function useKeys(active: boolean, onNumber: (index: number) => void, onEnter?: () => void) {
  const latest = useRef({ onNumber, onEnter })
  latest.current = { onNumber, onEnter }
  useEffect(() => {
    if (!active) return
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      const on = e.target as HTMLElement
      if (on.closest('input, textarea, select') || document.querySelector('dialog[open]')) return
      if (/^[1-9]$/.test(e.key)) { e.preventDefault(); latest.current.onNumber(Number(e.key) - 1) }
      else if (e.key === 'Enter' && latest.current.onEnter && !on.closest('button, a')) { e.preventDefault(); latest.current.onEnter() }
    }
    addEventListener('keydown', down)
    return () => removeEventListener('keydown', down)
  }, [active])
}
