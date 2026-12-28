import { hash, L, leaf } from './px.ts'

export type PadState = 'done' | 'next' | 'locked'
/** The colour of open river. */
export const RIVER = '#15506b'
const EDGE = '#0b2f3a'
const LEAF: Record<PadState, [top: string[], side: string, vein: string]> = {
  done: [['#17694f', '#2b9150', '#3ba552'], '#0f4a45', '#62bd4e'],
  next: [['#2b9150', '#62bd4e', '#8bd052'], '#17694f', '#b1e05a'],
  locked: [['#1d4358', '#23506a', '#2a5b76'], '#122f42', '#33677f'],
}
const MARK: Record<PadState, [colour: string, rows: string[]]> = {
  done: ['#f1f5f9', ['.........##', '........###', '.......###.', '##....###..', '###..###...', '.######....', '..####.....', '...##......']],
  next: ['#facc15', ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.####.####.', '.##.....##.']],
  locked: ['#7f9bb0', ['...#####...', '..##...##..', '..##...##..', '.#########.', '.####.####.', '.####.####.', '.#########.', '.#########.']],
}

/** A lily pad to stand on, 44 by 30. The boss's pad has no mark, since the boss stands on it. */
export function pad(state: PadState, marked = true): L {
  const o = new L(44, 30), [ramp, side, vein] = LEAF[state]
  o.ell(22, 17, 20, 10, side).ell(22, 13, 20, 10, leaf(ramp, 4))
  for (const [x, y] of [[5, 10], [6, 18], [18, 22], [32, 21], [39, 14], [15, 4]]) o.line(22, 13, x, y, vein)
  new L(44, 30).poly([[25, 12], [36, 0], [43, 6]], EDGE).p.forEach((c, i) => { if (c) o.p[i] = null })
  o.outline(EDGE)
  const [colour, rows] = MARK[state]
  if (marked) for (const [dy, c] of [[1, EDGE], [0, colour]] as const)
    rows.forEach((row, y) => [...row].forEach((p, x) => { if (p === '#') o.set(17 + x, 9 + y + dy, c) }))
  return o
}

export function lotus(): L {
  const o = new L(30, 24)
  o.ell(15, 18, 13, 4, leaf(['#17694f', '#2b9150', '#62bd4e'], 2))
  for (const [x, y, c] of [[4, 10, '#d9588c'], [26, 10, '#d9588c'], [9, 5, '#f08ab4'], [21, 5, '#f08ab4'], [15, 2, '#ffc2da']] as const)
    o.poly([[15, 19], [(x + 15) / 2 - 4, (y + 19) / 2], [x, y], [(x + 15) / 2 + 4, (y + 19) / 2]], c)
  return o.rect(14, 16, 3, 2, '#ffd15a').outline(EDGE)
}

/** One repeating piece of river. */
export function water(): L {
  const o = new L(128, 96).rect(0, 0, 128, 96, RIVER)
  for (let i = 0; i < 46; i++) {
    const w = 4 + Math.floor(hash(i, 3) * 12)
    o.rect(Math.floor(hash(i, 1) * (128 - w)), Math.floor(hash(i, 2) * 96), w, 1, ['#1b5f7b', '#114660', '#237390'][i % 3])
  }
  return o
}
