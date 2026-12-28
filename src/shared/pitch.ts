import type { Tone } from './vi.ts'

export type Point = [x: number, y: number]
/** Hỏi and ngã are one tone in the South, so they share a shape. */
export type Shape = Exclude<Tone, 'ngã'>
/** Saigon pitch from reference/tones.md, on a 48 by 26 chart. High is 3, low is 23, five pixels to a step. Two points are a line, three a curve. */
const PITCH: Record<Shape, Point[]> = {
  ngang: [[4, 8], [44, 8]], sắc: [[4, 13], [28, 12], [44, 3]], huyền: [[4, 13], [24, 15], [44, 23]],
  hỏi: [[4, 18], [18, 30], [44, 8]], nặng: [[4, 18], [24, 28], [44, 18]],
}
export const SHAPES = Object.keys(PITCH) as Shape[]
/** "hỏi / ngã" and "ngã" are both hỏi here. */
export const shapeOf = (tone: string): Shape => tone.split(' / ')[0].replace('ngã', 'hỏi') as Shape
export function pitchPath(shape: Shape): string {
  const [a, b, c] = PITCH[shape]
  return c ? `M${a}Q${b} ${c}` : `M${a}L${b}`
}

const STEPS = 24
/** Heights at even steps along the voice line. */
function heights(line: Point[]): number[] {
  const from = line[0][0], width = line.at(-1)![0] - from
  let k = 0
  return Array.from({ length: STEPS }, (_, i) => {
    const x = from + width * i / (STEPS - 1)
    while (k < line.length - 2 && line[k + 1][0] < x) k++
    const [ax, ay] = line[k], [bx, by] = line[k + 1]
    return bx === ax ? by : ay + (by - ay) * (x - ax) / (bx - ax)
  })
}
const curve = ([a, b, c]: Point[]): Point[] => !c ? [a, b] : Array.from({ length: 33 }, (_, i) => {
  const t = i / 32, at = (n: 0 | 1) => (1 - t) ** 2 * a[n] + 2 * t * (1 - t) * b[n] + t * t * c[n]
  return [at(0), at(1)]
})
const TARGETS = SHAPES.map(s => [s, heights(curve(PITCH[s]))] as const)
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length

/** Which tone a drawn line is closest to. Its shape counts most, how high it sits a little. Null when it is too short to tell. */
export function readTone(line: Point[]): Shape | null {
  if (line.length < 2 || line.at(-1)![0] - line[0][0] < 20) return null
  const drawn = heights(line), middle = mean(drawn)
  const off = (target: number[]) => {
    const m = mean(target)
    return Math.sqrt(mean(drawn.map((y, i) => ((y - middle) - (target[i] - m)) ** 2))) + .3 * Math.abs(middle - m)
  }
  return TARGETS.map(([s, t]) => [s, off(t)] as const).reduce((a, b) => b[1] < a[1] ? b : a)[0]
}
