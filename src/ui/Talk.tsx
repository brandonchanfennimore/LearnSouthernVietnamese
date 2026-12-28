import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import type { TeacherId } from '../art/teachers.ts'
import { isSpeaking, watchSpeaking } from './play.ts'
import { Scene } from './Scene.tsx'
import { Sprite } from './Sprite.tsx'

/** The tail of the speech box, pointing left at the teacher. One unit is four pixels. */
const Tail = () => (
  <svg className="tail" width="48" height="44" viewBox="0 0 12 11" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="var(--edge)" d="M9 0h3v11h-3v-1h-2v-1h-2v-1h-2v-1h-2v-1h-1v-1h1v-1h2v-1h2v-1h2v-1h2z" /><path fill="var(--panel)" d="M9 1h3v9h-3v-1h-2v-1h-2v-1h-2v-1h-2v-1h2v-1h2v-1h2v-1h2z" />
  </svg>
)

/** The teacher speaks everything in the box. The scene behind is dim and still, so he and the box stand out.
    says changes whenever he has something new to say, and his mouth moves then and while a recording plays. */
export function Talk({ who, mood, hit = false, says = '', top, children }: { who: TeacherId; mood?: 'idle' | 'good' | 'bad'; hit?: boolean; says?: string | number; top?: ReactNode; children: ReactNode }) {
  const speaking = useSyncExternalStore(watchSpeaking, isSpeaking)
  const [fresh, setFresh] = useState(true)
  useEffect(() => {
    setFresh(true)
    const quiet = setTimeout(() => setFresh(false), 1000)
    return () => clearTimeout(quiet)
  }, [says])
  return (
    <>
      <Scene world="mekong" calm className="backdrop" />
      <div className="shade" />
      <div className="guide"><div className={hit ? 'hit' : ''}><Sprite who={who} mood={mood} box={240} talking={speaking || fresh} /></div><Tail /></div>
      <div className="box">{top}{children}</div>
    </>
  )
}
