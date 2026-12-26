/** Dates are local calendar days, YYYY-MM-DD. */
export interface Strength { box: number; due: string }

/** Days to wait in each box. */
const GAPS = [0, 1, 3, 7, 14, 30]
const pad = (n: number) => String(n).padStart(2, '0')

export const today = (d = new Date()): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return today(new Date(y, m - 1, d + n))
}

export function grade(s: Strength | undefined, ok: boolean, day: string): Strength {
  if (!ok) return { box: 1, due: day }
  const box = Math.min(5, (s?.box ?? 0) + 1)
  return { box, due: addDays(day, GAPS[box]) }
}
