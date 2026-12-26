import { useEffect, useRef } from 'react'
import { H, mekong, W, type World } from '../art/mekong.ts'
import { useStill } from './still.ts'

const MAKERS = { mekong }
export type WorldId = keyof typeof MAKERS
const made: Partial<Record<WorldId, World>> = {}

export function Scene({ world }: { world: WorldId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const still = useStill()
  useEffect(() => {
    const w = (made[world] ??= MAKERS[world]())
    const g = ref.current!.getContext('2d')!
    let frame = 20
    const draw = () => { g.drawImage(w.base, 0, 0); w.anim(g, frame) }
    draw()
    if (still) return
    const timer = setInterval(() => { frame++; draw() }, 110)
    return () => clearInterval(timer)
  }, [world, still])
  return <canvas ref={ref} width={W} height={H} className="scene" aria-hidden="true" />
}
