import { useEffect, useRef, useState } from 'react'
import { TEACHERS, type Mood, type TeacherId } from '../art/teachers.ts'
import { useStill } from './still.ts'

/** Drawn at a whole-number scale that fits the box, so every pixel stays square. */
export function Sprite({ who, mood = 'idle', box }: { who: TeacherId; mood?: Exclude<Mood, 'blink'>; box: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const still = useStill()
  const [blink, setBlink] = useState(false)
  const t = TEACHERS[who], size = t.n * Math.max(1, Math.floor(box / t.n))

  useEffect(() => {
    if (still || mood !== 'idle') return
    let open: ReturnType<typeof setTimeout>
    const timer = setInterval(() => { setBlink(true); open = setTimeout(() => setBlink(false), 140) }, 3400)
    return () => { clearInterval(timer); clearTimeout(open); setBlink(false) }
  }, [still, mood])
  useEffect(() => {
    const g = ref.current!.getContext('2d')!
    g.clearRect(0, 0, t.n, t.n)
    t.draw(blink && mood === 'idle' ? 'blink' : mood).paint(g)
  }, [t, mood, blink])

  return <canvas ref={ref} width={t.n} height={t.n} className={`sprite ${mood}`} style={{ width: size, height: size }} aria-hidden="true" />
}
