import { boat } from './mekong.ts'
import { L, shade } from './px.ts'

const INK = '#17122e'
/** Sits with its feet on the bottom row. 22 by 18. */
export function frog(): L {
  const o = new L(22, 18), skin = shade(['#2f8f3e', '#5fc24a', '#a4e35c'], { n: 0 })
  o.ell(4, 14, 3, 3, '#2f8f3e').ell(17, 14, 3, 3, '#2f8f3e')
  o.ell(10.5, 11, 7, 5, skin).ell(10.5, 13, 4, 2.6, '#e9f7b0')
  o.ell(6, 5, 2.6, 2.6, skin).ell(15, 5, 2.6, 2.6, skin)
  o.rect(3, 16, 4, 1, '#ffd84f').rect(14, 16, 4, 1, '#ffd84f')
  o.outline(INK)
  o.rect(5, 4, 2, 2, INK).rect(14, 4, 2, 2, INK).rect(8, 10, 5, 1, INK)
  return o
}
/** Three coats of paint, so boats side by side are easy to tell apart. */
export const cargoBoat = (n: number): L =>
  boat(76, true, [['#5a2f33', '#8c4a3d', '#c97b4c'], ['#1f3f5c', '#2f6f8f', '#6bb7c4'], ['#3b2b45', '#6b4a7c', '#b08acb']][n % 3])

/** A message to em. 26 by 34. */
export function phone(): L {
  const o = new L(26, 34)
  o.rect(4, 1, 18, 32, '#3a2a5c').rect(6, 4, 14, 24, '#bfe9f2').rect(11, 30, 4, 1, '#8fa3c8')
  o.rect(7, 7, 9, 5, '#ffffff').rect(10, 15, 9, 5, '#ff8fa6').rect(7, 23, 7, 3, '#ffffff')
  return o.outline(INK)
}
/** Dinner at her parents' house: rice, soup and chopsticks. 40 by 34. */
export function table(): L {
  const o = new L(40, 34)
  o.ell(19.5, 20, 18, 6, (_x, _y, _nx, ny) => ny > .5 ? '#8a5030' : '#c98a4b').rect(17, 25, 6, 7, '#6b3f30').rect(12, 31, 16, 2, '#6b3f30')
  o.poly([[4, 16], [16, 16], [13, 21], [7, 21]], '#e8f0ff').ell(10, 15, 5, 2.6, '#ffffff')
  o.poly([[22, 15], [36, 15], [32, 21], [26, 21]], '#e5484d').ell(29, 15, 6, 2, '#ffb84d')
  o.line(14, 24, 25, 21, '#ffe9c0')
  for (const x of [8, 11, 27, 31]) o.rect(x, 7, 1, 4, '#c9d4e4').rect(x + 1, 4, 1, 3, '#c9d4e4')
  return o.outline(INK)
}
