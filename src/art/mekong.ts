import { RIVER } from './path.ts'
import { hash, L, leaf, noise, pick, shade } from './px.ts'

/** A still background plus what moves over it. frame goes up by one per tick. */
export interface World {
  base: HTMLCanvasElement
  /** Sky, trees and open water only. Its bottom row is the colour of the lesson river, so the two join. */
  far: HTMLCanvasElement
  anim(g: CanvasRenderingContext2D, frame: number): void
  animFar(g: CanvasRenderingContext2D, frame: number): void
}
export const W = 480,
  H = 210
export const FAR_H = 160
/** The page colour, so the grass at the bottom of the scene runs into the page. */
const NIGHT = '#0c1738'
function cumulus(l: L, cx: number, base: number, w: number, h: number, ramp: string[], s: number) {
  const cs: number[][] = []
  for (let i = 0; i < w / 5; i++) {
    const u = hash(i, 1, s) * 2 - 1,
      env = Math.pow(1 - u * u, 0.7),
      r = 5 + hash(i, 2, s) * h * 0.24 * (0.5 + env)
    cs.push([cx + (u * w) / 2, base - r * 0.4 - hash(i, 3, s) * h * env * 0.82, r])
  }
  cs.sort((a, b) => a[1] - b[1])
  for (const [x, y, r] of cs)
    l.ell(
      x,
      y,
      r * 1.25,
      r,
      (px, py, nx, ny) =>
        py > base ? null : pick(ramp, 0.62 - ny * 0.42 - nx * 0.2 - ((py - (base - h)) / h) * 0.22 + (noise(px / 3, py / 2, s) - 0.5) * 0.25),
      0.35,
      s,
    )
}
function palm(l: L, x: number, base: number, h: number, lean: number, sz: number, s: number, tone = 0) {
  const G = tone ? ['#17594f', '#1f7560', '#2d9468', '#4bb56b'] : ['#0f4a45', '#17694f', '#2b9150', '#62bd4e', '#b1e05a'],
    o = new L(l.w, l.h)
  const at = (t: number) => [x + lean * Math.pow(t, 1.7), base - h * t]
  for (let i = 0; i <= h; i++) {
    const t = i / h,
      [px, py] = at(t),
      w = Math.round(((3.2 - 1.4 * t + (t < 0.08 ? 2 : 0)) * sz) / 16) + 2
    for (let k = 0; k < w; k++) {
      const ring = (i + Math.floor(k / 2)) % 6 === 0
      o.set(px - w / 2 + k, py, ring ? '#4b2a2b' : pick(['#a86d4a', '#8d5440', '#6b3b37'], k / w))
    }
  }
  const [cx, cy] = at(1)
  const fr = [
    [-0.25, -0.75, 0.8],
    [0.35, -0.8, 0.8],
    [-1.05, 0.5, 0.95],
    [1.05, 0.45, 0.95],
    [-0.8, -0.42, 1],
    [0.8, -0.45, 1],
    [-1.15, 0.05, 1.05],
    [1.15, 0, 1.05],
    [-0.62, 0.75, 0.8],
    [0.6, 0.78, 0.8],
  ]
  fr.forEach(([dx, dy, k], fi) => {
    const len = sz * 1.7 * k,
      ex = cx + dx * len,
      ey = cy + dy * len * 0.8 + 4,
      mx = cx + dx * len * 0.55,
      my = cy + dy * len * 0.4 - len * 0.34,
      n = Math.ceil(len * 1.2),
      back = fi < 4
    const pt = (t: number) => [(1 - t) * (1 - t) * cx + 2 * t * (1 - t) * mx + t * t * ex, (1 - t) * (1 - t) * cy + 2 * t * (1 - t) * my + t * t * ey]
    for (let i = 2; i <= n; i++) {
      const t = i / n,
        [px, py] = pt(t),
        ll = sz * 0.52 * Math.pow(Math.sin(Math.PI * Math.min(0.97, t * 0.86 + 0.1)), 0.7)
      for (const sd of [1, -1]) {
        const L2 = ll * (sd > 0 ? 1 : 0.55)
        for (let j = 0; j < L2; j++) {
          const q = j / L2
          const gx = px + Math.sign(dx) * j * 0.55,
            gy = py + sd * j * 0.85 + (sd < 0 ? j * 0.25 : 0)
          if (i % 3 === 0 && q > 0.35) continue
          o.set(gx, gy, pick(G, (sd > 0 ? 0.58 : 0.85) - q * 0.45 - (back ? 0.25 : 0) + (hash(i, fi, s) - 0.5) * 0.28))
        }
      }
      o.set(px, py, back ? G[2] : G[G.length - 1])
    }
  })
  for (const [a, b] of [
    [-3, 2],
    [2, 3],
    [-1, 4],
  ]) {
    o.ell(cx + a, cy + b, 2.1, 2.1, shade(['#4a2c1c', '#8a5a2b', '#d19a4a'], { n: 0 }))
  }
  l.blit(o.outline(tone ? '#164c49' : '#0b2f3a'))
}
function tuft(l: L, x: number, y: number, h: number, ramp: string[], s: number) {
  for (let k = -3; k <= 3; k++) {
    const hh = h * (1 - Math.abs(k) * 0.17) * (0.7 + hash(x + k, y, s) * 0.5)
    for (let j = 0; j < hh; j++) l.set(x + k + ((k * j) / hh) * 1.4, y - j, pick(ramp, (j / hh) * 0.8 + hash(k, x, s) * 0.25))
  }
}
function person(l: L, x: number, y: number, shirt: string, pose = 0) {
  // y = feet
  l.rect(x - 2, y - 12, 5, 7, shirt)
  l.rect(x - 2, y - 5, 2, 5, '#2b2740')
  l.rect(x + 1, y - 5, 2, 5, '#2b2740')
  l.rect(x - 1, y - 15, 3, 3, '#d9956a')
  l.rect(x - 4, y - 16, 9, 1, '#c99a4e')
  l.rect(x - 3, y - 17, 7, 1, '#f0d08a')
  l.rect(x - 2, y - 18, 5, 1, '#f0d08a')
  l.rect(x, y - 19, 1, 1, '#fbe7b0')
  if (pose) {
    l.line(x + 2, y - 10, x + 7, y - 8, '#d9956a')
  }
}
export function boat(w: number, cargo: boolean, col: string[]) {
  // floating market boat with painted prow eyes
  const o = new L(w + 20, 60),
    b = 46
  o.poly(
    [
      [4, b - 10],
      [14, b - 3],
      [w + 6, b - 3],
      [w + 16, b - 10],
      [w + 8, b + 6],
      [12, b + 6],
    ],
    (x, y) => (y < b - 1 ? col[2] : y < b + 3 ? (x % 9 === 0 ? col[0] : col[1]) : col[0]),
  )
  o.line(4, b - 10, 14, b - 4, '#d9483b', 2)
  o.line(w + 15, b - 10, w + 6, b - 4, '#d9483b', 2)
  for (const ex of [15, w + 3]) {
    o.ell(ex, b, 2.6, 2, '#fff6df')
    o.set(ex, b, '#1c1420')
    o.set(ex + 1, b, '#1c1420')
  }
  if (cargo) {
    const f = [
      ['#5b9b2f', '#a7d64a', '#d7f07a'],
      ['#c9641c', '#f59a2b', '#ffd15a'],
      ['#a8243f', '#e84a5f', '#ff9a8a'],
    ]
    for (let k = 0; k < 3; k++)
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4 - r; i++) o.ell(22 + k * 15 + i * 4 + r * 2 - 2, b - 6 - r * 3, 2.4, 2.2, shade(f[k], { n: 0 }))
    o.rect(w - 14, b - 20, 24, 16, (x, y) => (x % 4 === 0 ? '#7a4a2c' : '#a8703e'))
    o.rect(w - 9, b - 16, 6, 6, '#ffe28a')
    o.rect(w, b - 16, 6, 6, '#ffe28a')
    o.poly(
      [
        [w - 18, b - 19],
        [w - 10, b - 27],
        [w + 6, b - 27],
        [w + 14, b - 19],
      ],
      (x, y) => pick(['#8c5a34', '#c08a48', '#e6bd6c'], noise(x / 1.5, y / 3, 4) * 0.8 + (b - 19 - y) * 0.05),
    )
    o.line(18, b - 6, 18, 3, '#7a4a2c')
    ;(
      [
        [8, '#f59a2b'],
        [14, '#5b9b2f'],
        [20, '#e84a5f'],
      ] as [number, string][]
    ).forEach(([y, cc]) => {
      o.line(18, y - 3, 22, y - 1, '#5a3a24')
      o.ell(23, y + 1, 2, 2.3, shade([cc, '#ffe9a8'], { n: 0, b: 0.35 }))
    })
  } else {
    for (let i = 0; i < 20; i++) {
      const t = i / 19
      o.rect(20 + i, b - 5 - Math.sin(t * Math.PI) * 10, 1, Math.sin(t * Math.PI) * 10 + 2, i % 4 === 0 ? '#8c5a34' : '#cf9d55')
    }
    person(o, w - 2, b - 2, '#8b5cf6', 1)
    o.line(w + 5, b - 22, w + 15, b + 7, '#6b4226')
  }
  return o.outline('#1b2440')
}
function stiltHouse(l: L, x: number, y: number) {
  // y = deck
  const o = new L(l.w, l.h)
  for (const px of [2, 20, 38, 56, 74, 92])
    for (let j = 0; j < 22; j++) o.rect(x + px, y + j, 3, 1, j > 15 ? '#23505f' : ['#8a5a3c', '#6b3f30', '#4c2b2a'][j % 7 === 0 ? 2 : 1])
  o.line(x + 3, y + 12, x + 22, y + 3, '#4c2b2a')
  o.line(x + 57, y + 12, x + 76, y + 3, '#4c2b2a')
  // walls
  o.rect(x + 14, y - 30, 62, 30, (a, b) =>
    (a - x) % 6 === 0 ? '#6e3f2c' : pick(['#9c6238', '#b57742', '#cb9052'], noise(a / 6, b / 9, 3) * 0.7 + (y - b) / 60),
  )
  o.rect(x + 14, y - 30, 62, 4, '#5c3329')
  o.rect(x + 36, y - 22, 12, 22, '#3a2030')
  o.rect(x + 38, y - 20, 8, 20, '#ffcf6b')
  o.rect(x + 38, y - 20, 8, 5, '#ffe9a8')
  o.rect(x + 40, y - 9, 5, 9, '#c97b3c')
  for (const wx of [19, 56]) {
    o.rect(x + wx, y - 22, 14, 12, '#4c2b2a')
    o.rect(x + wx + 4, y - 20, 6, 8, '#ffe08a')
    o.rect(x + wx + 7, y - 20, 1, 8, '#8a5a3c')
    o.rect(x + wx + 1, y - 21, 3, 10, (a, b) => (b % 2 ? '#2f8f8a' : '#1f6e73'))
    o.rect(x + wx + 10, y - 21, 3, 10, (a, b) => (b % 2 ? '#2f8f8a' : '#1f6e73'))
    for (let i = 0; i < 13; i += 2) o.ell(x + wx + i, y - 9, 1.6, 1.6, i % 4 ? '#e8587a' : '#4fae4a')
  }
  // lean-to kitchen with tin roof
  o.rect(x + 76, y - 20, 20, 20, (a, b) => (b % 4 === 0 ? '#6b4a3f' : '#94705a'))
  o.rect(x + 82, y - 14, 8, 7, '#3a2030')
  o.poly(
    [
      [x + 74, y - 27],
      [x + 100, y - 19],
      [x + 100, y - 16],
      [x + 74, y - 23],
    ],
    (a) => (a % 3 === 0 ? '#5d7f92' : a % 3 === 1 ? '#8fb3c0' : '#b9d5d8'),
  )
  // thatch
  o.poly(
    [
      [x + 4, y - 26],
      [x + 24, y - 54],
      [x + 66, y - 54],
      [x + 86, y - 26],
    ],
    (a, b) => {
      const row = (b - (y - 54)) % 7
      return pick(
        ['#7d4b33', '#a56a38', '#cf9446', '#ecc067', '#fbe29a'],
        0.42 +
          (noise(a / 1.1, b / 4, 8) - 0.5) * 0.75 -
          row * 0.05 +
          (1 - (b - (y - 54)) / 28) * 0.24 +
          (a < x + 30 ? 0.08 : 0) -
          (a > x + 64 ? 0.18 : 0),
      )
    },
  )
  for (let a = 4; a < 87; a++) {
    const n = 1 + hash(a, 2, 5) * 4
    for (let j = 0; j < n; j++) o.set(x + a, y - 25 + j, j > n - 2 ? '#7d4b33' : '#b87c3d')
  }
  o.rect(x + 23, y - 57, 45, 3, (a) => (a % 5 < 2 ? '#7d4b33' : '#e0ad5a'))
  // deck, rail, jars, hammock, ladder
  o.rect(x - 6, y - 1, 108, 2, (a) => (a % 7 === 0 ? '#6e3f2c' : '#d19a5c'))
  o.rect(x - 6, y + 1, 108, 2, '#6e3f2c')
  for (let a = -5; a < 14; a += 6) o.rect(x + a, y - 10, 1, 9, '#8a5a3c')
  o.rect(x - 6, y - 10, 20, 1, '#cb9052')
  for (const [jx, r] of [
    [80, 4],
    [89, 5],
  ])
    o.ell(x + jx, y - r, r, r, shade(['#5a2f33', '#8c4a3d', '#bd6f4c', '#e39d6c'], { n: 0.1 }))
  for (let i = 0; i <= 12; i++) o.set(x - 5 + i * 1.6, y - 8 + Math.sin((i / 12) * Math.PI) * 5, '#f4efe0')
  for (let i = 0; i < 20; i++) (o.set(x - 1, y + i, '#6e3f2c'), o.set(x + 5, y + i, '#6e3f2c'), i % 4 === 1 && o.rect(x - 1, y + i, 7, 1, '#cb9052'))
  l.blit(o.outline('#2a1a33'))
  // smoke comes from kitchen in anim
}
function lotus(l: L, x: number, y: number, big: number) {
  l.ell(x - 6, y + 3, 7, 2.2, shade(['#12645a', '#249468', '#6cc96a'], { n: 0.2, s: x }))
  l.ell(x + 7, y + 4, 6, 2, shade(['#12645a', '#249468', '#6cc96a'], { n: 0.2, s: x + 1 }))
  if (!big) return
  const o = new L(l.w, l.h)
  o.line(x, y - 6, x, y + 3, '#1b7355')
  o.poly(
    [
      [x - 6, y - 9],
      [x, y - 5],
      [x + 6, y - 9],
      [x + 3, y - 4],
      [x - 3, y - 4],
    ],
    '#d8478c',
  )
  o.poly(
    [
      [x - 4, y - 12],
      [x - 1, y - 5],
      [x - 4, y - 5],
    ],
    '#f07cb0',
  )
  o.poly(
    [
      [x + 4, y - 12],
      [x + 1, y - 5],
      [x + 4, y - 5],
    ],
    '#f07cb0',
  )
  o.poly(
    [
      [x, y - 14],
      [x + 2, y - 9],
      [x, y - 5],
      [x - 2, y - 9],
    ],
    '#ffc1dc',
  )
  o.set(x, y - 6, '#ffd95a')
  l.blit(o.outline('#5b1f57'))
}
function hyacinth(l: L, x: number, y: number, s: number) {
  for (let i = 0; i < 9; i++)
    l.ell(x + hash(i, 1, s) * 24 - 12, y + hash(i, 2, s) * 5 - 2, 3.2, 2.2, shade(['#0f5a4c', '#1f8a55', '#55bd55', '#a5e060'], { n: 0.2, s: i }))
  for (let i = 0; i < 4; i++) {
    const a = x - 9 + i * 6,
      b = y - 5 - hash(i, 4, s) * 3
    l.rect(a, b, 2, 6, '#1f8a55')
    l.ell(a + 0.5, b, 1.8, 2.4, shade(['#6d4bc4', '#a47cf0', '#dcc4ff'], { n: 0 }))
  }
}
function banana(l: L, x: number, y: number, s: number) {
  const o = new L(l.w, l.h)
  o.rect(x - 2, y - 24, 4, 24, (a, b) => (a < x ? '#8fbf5a' : '#4e8a45'))
  ;[
    [-24, -20],
    [22, -24],
    [-14, -36],
    [13, -38],
    [-28, -4],
    [27, -6],
  ].forEach(([dx, dy], k) => {
    const n = 26
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        px = x + dx * t,
        py = y - 23 + dy * t - Math.sin(t * Math.PI) * 7 + t * t * 8,
        w = 5.5 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08))
      for (let j = -w; j <= w; j++)
        if (!(i % 7 === 5 && Math.abs(j) > w * 0.4))
          o.set(
            px + j * 0.35,
            py + j,
            Math.abs(j) < 0.6
              ? '#d9f07f'
              : pick(['#14604c', '#23864f', '#4db04f', '#8ad457'], j < 0 ? 0.8 - hash(i >> 1, k, s) * 0.2 : 0.4 - hash(i >> 1, k, s) * 0.25),
          )
    }
  })
  l.blit(o.outline('#0b3a3c'))
}
function bottomGrass(l: L) {
  for (let x = 0; x < W; x++) {
    const h = 5 + noise(x / 9, 1, 9) * 7 + (hash(x, 1, 4) > 0.6 ? hash(x, 2, 4) * 7 : 0)
    for (let j = 0; j < h; j++) l.set(x, H - 1 - j, NIGHT)
    if (h > 9) l.set(x, H - 1 - Math.floor(h), '#0c2436')
  }
}

/** Four birds crossing the sky. */
function birds(g: CanvasRenderingContext2D, f: number) {
  for (let i = 0; i < 4; i++) {
    const x = (((f * 0.8 + i * 17) % 560) - 40) | 0,
      y = 44 + i * 6 - (i % 2) * 9 + Math.round(Math.sin(f / 9 + i)),
      u = Math.floor(f / 3 + i) % 2
    g.fillStyle = '#fff'
    g.fillRect(x, y, 4, 1)
    g.fillRect(x + 4, y - 1, 2, 1)
    if (u) {
      g.fillRect(x, y - 2, 1, 2)
      g.fillRect(x + 2, y - 3, 1, 3)
    } else {
      g.fillRect(x, y + 1, 1, 1)
      g.fillRect(x + 2, y + 1, 1, 2)
    }
    g.fillStyle = '#f5a43c'
    g.fillRect(x + 6, y - 1, 1, 1)
  }
}

export function mekong(): World {
  const l = new L(W, H),
    HZ = 108,
    sky = ['#155fc4', '#1a78d8', '#2394e4', '#38b4ec', '#69d1f1', '#a6e8f5']
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) l.set(x, y, pick(sky, (y / HZ) * 0.92 + (noise(x / 34, y / 5, 2) - 0.5) * 0.16))
  for (let i = 0; i < 9; i++) {
    const x = hash(i, 1, 31) * W,
      y = 8 + hash(i, 2, 31) * 34,
      n = 20 + hash(i, 3, 31) * 30
    for (let a = 0; a < n; a++)
      if (noise(a / 4, i, 3) > 0.3) {
        l.set(x + a, y, '#4cc3ee')
        if (noise(a / 5, i, 8) > 0.55) l.set(x + a, y - 1, '#7fdcf3')
      }
  }
  const A = ['#2ea9e3', '#4bc4ec', '#74daf2', '#9deaf6'],
    B = ['#79cfec', '#a9e4f3', '#d3f4f9', '#f4fdff', '#ffffff']
  ;[
    [60, 150, 58],
    [190, 120, 40],
    [300, 170, 62],
    [440, 150, 52],
  ].forEach(([x, w, h], i) => cumulus(l, x, HZ, w, h, A, i + 1))
  ;[
    [20, 110, 32],
    [118, 110, 46],
    [232, 130, 30],
    [352, 140, 48],
    [462, 90, 34],
  ].forEach(([x, w, h], i) => cumulus(l, x, HZ, w, h, B, i + 20))
  // hazy delta tree lines
  for (let x = 0; x < W; x++) {
    const h = 9 + noise(x / 13, 1, 5) * 11 + noise(x / 3, 2, 5) * 4
    for (let j = 0; j < h; j++) l.set(x, HZ - j, j > h - 2 ? '#86d3b7' : pick(['#3f9d97', '#57b5a2'], noise(x / 4, j / 3, 3)))
  }
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 56 + hash(i, 1, 6) * 20
    palm(l, x, HZ - 2, 24 + hash(i, 2, 6) * 10, hash(i, 3, 6) * 10 - 5, 6, i, 1)
  }
  for (let i = 0; i < 64; i++) {
    const x = i * 7.8 + hash(i, 1, 7) * 5,
      r = 5 + hash(i, 2, 7) * 5
    l.ell(x, HZ - r * 0.55, r * 1.2, r, leaf(['#13514f', '#1b6d58', '#2b8d5c', '#57b45c'], i), 0.7, i)
  }
  // river
  const wr = ['#14567a', '#18698c', '#1f84a0', '#2ba0b1', '#4dbfc4', '#8fe2da']
  for (let y = HZ; y < H; y++) {
    const d = (y - HZ) / (H - HZ)
    for (let x = 0; x < W; x++) {
      let v = 0.78 - d * 0.62 + (noise(x / (7 + d * 26), y / (1 + d * 1.6), 11) - 0.5) * 0.42
      l.set(x, y, pick(wr, v))
    }
  }
  for (let y = HZ; y < HZ + 15; y++)
    for (let x = 0; x < W; x++)
      if (noise(x / 6, y / 1.1, 12) > 0.36 + (y - HZ) * 0.03) l.set(x, y, pick(['#1b6463', '#237a6c', '#2f8f77'], noise(x / 5, y, 13)))
  for (let x = 300; x < 392; x++)
    for (let y = 150; y < 170; y++)
      if (noise(x / 7, y / 1.1, 15) > 0.42 + (y - 150) * 0.018) l.set(x, y, pick(['#3b4a5c', '#6a5a58', '#a57c50'], noise(x / 5, y / 1.4, 16)))
  for (let i = 0; i < 120; i++) {
    const y = HZ + 6 + Math.pow(hash(i, 1, 14), 1.2) * 78,
      x = hash(i, 2, 14) * W,
      n = 2 + ((y - HZ) / 9) * hash(i, 3, 14)
    for (let a = 0; a < n * 2; a++) l.set(x + a, y, '#b9f2e6')
  }
  // distant sampans
  for (const x of [140, 224, 262]) {
    l.rect(x, HZ + 7, 14, 1, '#3b2330')
    l.rect(x + 1, HZ + 8, 12, 1, '#5a3430')
    l.rect(x + 4, HZ + 4, 6, 3, '#c08a48')
    l.rect(x + 3, HZ + 10, 9, 1, '#176074')
  }
  const far = new L(W, FAR_H), deep = [RIVER, RIVER, '#1b5f7b', '#18698c', '#1f84a0', '#2ba0b1']
  for (let y = 0; y < FAR_H; y++)
    for (let x = 0; x < W; x++) {
      const d = (y - HZ - 13) / (FAR_H - HZ - 16)
      far.set(x, y, d < 0 ? l.p[y * W + x] : pick(deep, 0.8 - d * 0.85 + (noise(x / (9 + d * 20), y / 1.4, 11) - 0.5) * 0.4 * (1 - d)))
    }
  stiltHouse(l, 300, 146)
  // jetty from the left bank, with fish trap, jar and lantern
  const br = new L(W, H)
  for (const x of [66, 84, 102, 118])
    for (const q of [0, 9]) br.rect(x + q * 0.5, 150 + q * 0.4, 2, 16, (a, b) => (b > 161 ? '#1f5a6b' : q ? '#5a3430' : '#8a5a3c'))
  br.poly(
    [
      [44, 147],
      [118, 147],
      [126, 153],
      [44, 153],
    ],
    (x, y) => (x % 6 === 0 ? '#7a4a34' : pick(['#a87042', '#c9955a', '#e2b678'], noise(x / 6, y / 2, 3))),
  )
  br.rect(44, 154, 82, 2, '#6b3f30')
  br.rect(119, 128, 2, 20, '#8a5a3c')
  br.rect(114, 128, 6, 1, '#8a5a3c')
  br.rect(112, 130, 4, 5, '#ffd36b')
  br.rect(112, 129, 4, 1, '#c8463c')
  br.rect(112, 135, 4, 1, '#c8463c')
  br.ell(98, 144, 4, 4, shade(['#5a2f33', '#8c4a3d', '#bd6f4c', '#e39d6c'], { n: 0.1 }))
  br.ell(82, 145, 7, 3.4, (x, y) => ((x + y) % 3 === 0 || (x - y + 99) % 3 === 0 ? '#8a5a3c' : '#e2b678'))
  l.blit(br.outline('#23304a'))
  // banks
  const gr = ['#0f4c47', '#176a4e', '#2a8d4c', '#58b549', '#9ed84e', '#d7f06a']
  const top = (x: number) => 193 - Math.pow(Math.abs(x - 236) / 236, 1.5) * 34 + (noise(x / 11, 3, 2) - 0.5) * 7
  for (let x = 0; x < W; x++) {
    const t = Math.round(top(x))
    for (let y = t; y < H; y++) {
      const d = (y - t) / 26
      l.set(x, y, y - t < 2 ? gr[4] : pick(gr, 0.68 - d * 0.5 + (noise(x / 5, y / 2, 17) - 0.5) * 0.6))
    }
    if (hash(x, 5, 1) > 0.5) l.set(x, t - 1, gr[3])
    l.set(x, t + 0, hash(x, 6, 1) > 0.6 ? gr[5] : gr[4])
  }
  for (let i = 0; i < 120; i++) {
    const x = hash(i, 1, 41) * W,
      t = top(x),
      y = t + hash(i, 2, 41) * (H - t - 8) + 2
    tuft(l, Math.round(x), Math.round(y), 4 + hash(i, 3, 41) * 6, gr.slice(1), i)
  }
  for (let i = 0; i < 26; i++) {
    const x = hash(i, 1, 51) * W,
      y = top(x) + 4 + hash(i, 2, 51) * 16,
      c = ['#ff8fb4', '#ffd95a', '#fff6ef'][i % 3]
    l.set(x - 1, y, c)
    l.set(x + 1, y, c)
    l.set(x, y - 1, c)
    l.set(x, y + 1, c)
    l.set(x, y, '#e8743b')
  }
  for (const [x, y, r, s] of [
    [8, 168, 20, 1],
    [34, 176, 15, 2],
    [470, 166, 22, 3],
    [444, 176, 16, 4],
    [416, 184, 11, 5],
    [66, 184, 10, 6],
  ])
    l.ell(x, y, r, r * 0.72, leaf(['#0c4043', '#125a4b', '#1f7f4c', '#48a84a', '#8fd350'], s), 0.7, s)
  hyacinth(l, 150, 186, 1)
  hyacinth(l, 282, 190, 2)
  hyacinth(l, 122, 176, 3)
  lotus(l, 186, 184, 1)
  lotus(l, 214, 190, 0)
  lotus(l, 246, 186, 1)
  lotus(l, 318, 184, 1)
  lotus(l, 342, 178, 0)
  banana(l, 404, 180, 2)
  palm(l, 20, 186, 118, 16, 18, 1)
  palm(l, 62, 182, 74, -9, 14, 2)
  palm(l, 462, 184, 122, -22, 18, 3)
  palm(l, 428, 186, 70, 9, 13, 4)
  bottomGrass(l)
  const base = l.canvas(),
    b1 = boat(76, true, ['#5a2f33', '#8c4a3d', '#c97b4c']).canvas(),
    b2 = boat(44, false, ['#3b2b45', '#6b4438', '#a8703e']).canvas()
  return {
    base,
    far: far.canvas(),
    animFar: birds,
    anim(g, f) {
      const k = Math.floor(f / 5) % 2
      g.drawImage(b1, 152, 114 + k)
      g.drawImage(b2, 232, 136 + (Math.floor(f / 6) % 2))
      g.fillStyle = '#d9fbef'
      for (let i = 0; i < 26; i++) {
        if ((i + Math.floor(f / 3)) % 5) continue
        g.fillRect((100 + hash(i, 1, 77) * 290) | 0, (122 + hash(i, 2, 77) * 54) | 0, (3 + hash(i, 3, 77) * 4) | 0, 1)
      }
      birds(g, f)
      for (let i = 0; i < 7; i++) {
        const q = (f / 2 + i * 6) % 42
        g.fillStyle = q < 16 ? '#e9f6f8' : '#c6e8f0'
        const r = (1 + q / 14) | 0
        g.fillRect((388 + Math.sin(q / 6) * 3 + q / 5) | 0, (120 - q) | 0, r + 1, r)
      }
    },
  }
}
