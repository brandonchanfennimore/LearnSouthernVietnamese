import { useEffect, useRef, type ReactNode } from 'react'
import { water } from '../art/path.ts'
import type { L } from '../art/px.ts'

export function Art({ of, className }: { of: L; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = ref.current!.getContext('2d')!
    g.clearRect(0, 0, of.w, of.h)
    of.paint(g)
  }, [of])
  return <canvas ref={ref} width={of.w} height={of.h} className={className} aria-hidden="true" />
}

let tile = ''
export const riverTile = () => tile ||= `url(${water().canvas().toDataURL()})`
/** Open water, as wide as the window. */
export const River = ({ children }: { children: ReactNode }) => <div className="river" style={{ backgroundImage: riverTile() }}>{children}</div>
