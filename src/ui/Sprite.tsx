import { useEffect, useRef, useState } from 'react'
import { TEACHERS, type TeacherId } from '../art/teachers.ts'
import { useStill } from './still.ts'

/** Drawn at a whole-number scale that fits the box, so every pixel stays square. */
export function Sprite({ who, mood = 'idle', box, talking = false }: { who: TeacherId; mood?: 'idle' | 'good' | 'bad'; box: number; talking?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const still = useStill()
  const [blink, setBlink] = useState(false)
  const [open, setOpen] = useState(false)
  const t = TEACHERS[who], size = t.n * Math.max(1, Math.floor(box / t.n))

  useEffect(() => {
    if (still || mood !== 'idle') return
    let shut: ReturnType<typeof setTimeout>
    const timer = setInterval(() => { setBlink(true); shut = setTimeout(() => setBlink(false), 140) }, 3400)
    return () => { clearInterval(timer); clearTimeout(shut); setBlink(false) }
  }, [still, mood])
  useEffect(() => {
    if (still || !talking) return
    const timer = setInterval(() => setOpen(o => !o), 150)
    return () => { clearInterval(timer); setOpen(false) }
  }, [still, talking])
  useEffect(() => {
    const g = ref.current!.getContext('2d')!
    g.clearRect(0, 0, t.n, t.n)
    t.draw(mood !== 'idle' ? mood : open ? 'talk' : blink ? 'blink' : 'idle').paint(g)
  }, [t, mood, blink, open])

  return <canvas ref={ref} width={t.n} height={t.n} className={`sprite ${mood}`} style={{ width: size, height: size }} aria-hidden="true" />
}
