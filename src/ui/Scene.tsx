import { useEffect, useRef } from 'react'
import { FAR_H, H, mekong, W, type World } from '../art/mekong.ts'
import { useStill } from './still.ts'

const MAKERS = { mekong }
export type WorldId = keyof typeof MAKERS
const made: Partial<Record<WorldId, World>> = {}

/** far: only the horizon, for joining onto the lesson river. calm: nothing moves, for behind a lesson. */
export function Scene({ world, far = false, calm = false, className = 'scene' }: { world: WorldId; far?: boolean; calm?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const still = useStill() || calm
  useEffect(() => {
    const w = (made[world] ??= MAKERS[world]())
    const g = ref.current!.getContext('2d')!
    let frame = 20
    const draw = () => { g.drawImage(far ? w.far : w.base, 0, 0); (far ? w.animFar : w.anim)(g, frame) }
    draw()
    if (still) return
    // Nobody sees it move while it is scrolled away.
    let timer: ReturnType<typeof setInterval> | undefined
    const seen = new IntersectionObserver(([e]) => {
      clearInterval(timer)
      timer = e.isIntersecting ? setInterval(() => { frame++; draw() }, 110) : undefined
    })
    seen.observe(ref.current!)
    return () => { seen.disconnect(); clearInterval(timer) }
  }, [world, far, still])
  return <canvas ref={ref} width={W} height={far ? FAR_H : H} className={className} aria-hidden="true" />
}
