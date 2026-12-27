import { createContext, useContext, useEffect, useState } from 'react'
import { play } from './play.ts'
import { effectLeft } from './sfx.ts'

/** Whether recordings start by themselves. */
export const AutoPlay = createContext(true)

export function Listen({ src, auto = false, label = 'Play', onSkip }: { src: string; auto?: boolean; label?: string; onSkip?: () => void }) {
  const autoPlay = useContext(AutoPlay)
  const [failed, setFailed] = useState(false)
  const start = async () => setFailed(await play(src) === 'failed')
  useEffect(() => {
    if (!auto || !autoPlay) return
    const wait = setTimeout(() => void start(), effectLeft())
    return () => clearTimeout(wait)
  }, [src])
  return (
    <span className="listen">
      <button type="button" className="btn second" onClick={() => void start()}>{label}</button>
      {failed && <span role="alert">This recording won’t play.</span>}
      {failed && onSkip && <button type="button" className="btn second" onClick={onSkip}>Skip</button>}
    </span>
  )
}
