import { hash, L, noise, pick, shade } from './px.ts'

export type Mood = 'idle' | 'good' | 'bad' | 'blink' | 'talk'
export type TeacherId = 'cas' | 'nghe' | 'hutieu' | 'ti' | 'com' | 'xoai' | 'sau' | 'thanh'
/** n is the sprite's width and height in pixels. */
export interface Teacher {
  name: string
  what: string
  why: string
  n: number
  draw(m: Mood): L
}
const INK = '#17122e'
export const TEACHERS: Record<TeacherId, Teacher> = {
  thanh: {
    name: 'Thanh',
    what: 'Dragon fruit',
    why: 'Sleepy, sarcastic, secretly kind.',
    n: 36,
    draw(m: Mood) {
      const o = new L(36, 36),
        c = '#e8357f',
        d = '#b81f6b',
        g = '#3fae5a'
      o.rect(12, 23, 12, 8, '#1f8f8a')
      for (let y = 23; y < 31; y++) for (let x = 12; x < 24; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) o.set(x, y, '#7fe0c4')
      o.ell(9, m === 'good' ? 20 : 26, 2.6, 3.2, c)
      o.ell(27, m === 'good' ? 20 : 26, 2.6, 3.2, c)
      o.rect(12, 31, 4, 2, d)
      o.rect(20, 31, 4, 2, d)
      o.ell(18, 14, 10.5, 9.5, (x, y, nx, ny) => (nx > 0.62 || ny > 0.72 ? d : c))
      for (const [x, y, s] of [
        [7, 12, -1],
        [8, 18, -1],
        [29, 12, 1],
        [28, 18, 1],
      ])
        o.poly(
          [
            [x, y - 2],
            [x + s * 5, y - 5],
            [x + s * 1, y + 2],
          ],
          g,
        )
      for (const [x, h] of [
        [13, 6],
        [18, 8],
        [23, 6],
      ])
        o.poly(
          [
            [x - 2, 6],
            [x + (x - 18) * 0.5, 6 - h + 2],
            [x + 2, 6],
          ],
          g,
        )
      o.outline(INK)
      if (m === 'good') {
        for (const x of [13, 21]) {
          o.line(x - 1, 14, x + 1, 12, INK)
          o.line(x + 1, 12, x + 3, 14, INK)
        }
        o.rect(16, 17, 5, 3, INK)
        o.rect(17, 19, 3, 1, '#ffb3cf')
      } else if (m === 'blink') {
        o.rect(12, 14, 5, 1, INK)
        o.rect(20, 14, 5, 1, INK)
        o.rect(17, 18, 3, 1, INK)
      } else {
        for (const x of [12, 20]) {
          o.rect(x, 12, 5, 4, '#fff3d6')
          o.rect(x, 12, 5, m === 'bad' ? 1 : 2, INK)
          o.rect(x + (m === 'bad' ? 0 : 3), 14, 2, 2, INK)
        }
        m === 'bad' ? (o.line(16, 20, 18, 18, INK), o.line(18, 18, 21, 20, INK)) : o.line(17, 19, 20, 18, INK)
      }
      return o
    },
  },
  nghe: {
    name: 'Nghé',
    what: 'Buffalo calf',
    why: 'Eager, warm, easily proud of you.',
    n: 40,
    draw(m: Mood) {
      const o = new L(40, 40),
        R = ['#4d4a86', '#6c69ad', '#8b8acb', '#aeb0e6']
      o.ell(33, 27, 2, 4, R[1])
      o.rect(34, 30, 2, 3, '#332f63')
      for (const x of [11, 18, 23, 29]) (o.rect(x - 2, 32, 5, 4, R[0]), o.rect(x - 2, 35, 5, 1, '#332f63'))
      o.ell(20, 22, 14.5, 12.5, shade(R, { n: 0, b: 0.6 }))
      o.ell(4.5, 17, 4, 2.5, R[1])
      o.ell(35.5, 17, 4, 2.5, R[1])
      o.ell(4.5, 17, 2, 1, '#f59bb0')
      o.ell(35.5, 17, 2, 1, '#f59bb0')
      for (const s of [-1, 1]) {
        o.line(20 + s * 8, 10, 20 + s * 13, 8, '#f0dcae', 3)
        o.line(20 + s * 13, 8, 20 + s * 14, 4, '#fff6d8', 2)
      }
      o.ell(20, 9, 4, 2.6, '#332f63')
      o.ell(20, 26, 8.5, 5.6, shade(['#e0a4b2', '#ffd0cf', '#ffe9e0'], { n: 0, b: 0.6 }))
      o.outline('#1c1838')
      o.set(16, 24, '#8a4a68')
      o.set(24, 24, '#8a4a68')
      o.rect(9, 14, 3, 1, '#e4e6ff')
      o.rect(8, 15, 1, 3, '#e4e6ff')
      for (const x of [8, 30]) o.rect(x, 22, 3, 2, '#ff8fa6')
      if (m === 'good') {
        for (const x of [12, 25]) {
          o.line(x, 19, x + 1, 17, INK)
          o.line(x + 2, 17, x + 3, 19, INK)
        }
        o.rect(18, 27, 5, 3, '#8a2f50')
        o.rect(19, 29, 3, 1, '#ff8fa6')
      } else if (m === 'blink') {
        o.rect(12, 18, 4, 1, INK)
        o.rect(25, 18, 4, 1, INK)
        o.rect(18, 28, 5, 1, '#8a4a68')
      } else {
        for (const x of [12, 25]) {
          o.rect(x, 16, 3, 4, INK)
          o.set(x, 16, '#fff')
        }
        if (m === 'bad') {
          o.line(11, 13, 15, 14, INK)
          o.line(25, 14, 29, 13, INK)
          o.rect(19, 28, 3, 2, '#8a2f50')
          o.rect(32, 12, 2, 3, '#7fd8f0')
        } else {
          o.set(17, 27, '#8a4a68')
          o.rect(18, 28, 5, 1, '#8a4a68')
          o.set(23, 27, '#8a4a68')
        }
      }
      return o
    },
  },
  sau: {
    name: 'Sáu Sấu',
    what: 'Crocodile ferryman',
    why: 'Gruff uncle who has rowed every canal.',
    n: 44,
    draw(m: Mood) {
      const o = new L(44, 44),
        g = '#3fae6a',
        d = '#5b3fa0',
        y = '#ffd84f',
        w = '#fff3e4',
        r = '#f0526b',
        up = m === 'good' ? -4 : 0
      o.poly(
        [
          [10, 42],
          [12, 24],
          [32, 24],
          [35, 42],
        ],
        d,
      )
      o.poly(
        [
          [14, 42],
          [16, 27],
          [25, 27],
          [25, 42],
        ],
        g,
      )
      for (let i = 29; i < 42; i += 3) o.rect(16, i, 9, 1, y)
      o.poly(
        [
          [31, 34],
          [42, 42],
          [30, 42],
        ],
        g,
      )
      o.set(38, 38, d)
      o.set(35, 36, d)
      o.rect(12, 24, 20, 4, (x, yy) => (((x >> 1) + (yy >> 1)) % 2 ? w : r))
      o.rect(27, 28, 4, 7, (x, yy) => (((x >> 1) + (yy >> 1)) % 2 ? w : r))
      o.poly(
        [
          [12, 22],
          [12, 9],
          [22, 7],
          [33, 10],
          [33, 22],
        ],
        g,
      )
      o.poly(
        [
          [2, 22],
          [3, 15],
          [14, 13],
          [24, 22],
        ],
        g,
      )
      o.rect(12, 7, 5, 5, g)
      o.rect(20, 6, 6, 5, g)
      for (const [a, b] of [
        [28, 9],
        [31, 13],
        [33, 18],
      ])
        o.poly(
          [
            [a, b],
            [a + 4, b - 3],
            [a + 3, b + 3],
          ],
          y,
        )
      if (m === 'good') {
        o.poly(
          [
            [3, 22],
            [23, 22],
            [22, 28],
            [6, 27],
          ],
          r,
        )
        o.rect(5, 26, 16, 2, g)
      }
      for (let i = 4; i < 22; i += 3)
        o.poly(
          [
            [i, 22],
            [i + 1, 25],
            [i + 2, 22],
          ],
          w,
        )
      o.rect(4, 14, 2, 2, d)
      o.line(38, 2 + up, 38, 36 + up, y, 2)
      o.poly(
        [
          [35, 1 + up],
          [42, 1 + up],
          [42, 11 + up],
          [39, 14 + up],
          [35, 11 + up],
        ],
        y,
      )
      o.line(38, 3 + up, 38, 11 + up, r)
      o.rect(34, 27 + up, 6, 5, g)
      o.outline(INK)
      for (const x of [13, 21]) {
        if (m === 'good' || m === 'blink') o.rect(x, 9, 4, 1, INK)
        else {
          o.rect(x, 8, 4, 3, w)
          o.rect(x + (m === 'bad' ? 2 : 0), 8, 2, 3, INK)
        }
      }
      if (m === 'bad') {
        o.line(12, 5, 16, 7, INK)
        o.line(20, 7, 25, 4, INK)
      }
      for (const [a, b] of [
        [27, 13],
        [29, 17],
        [25, 16],
        [18, 16],
        [15, 18],
      ])
        o.rect(a, b, 2, 1, d)
      return o
    },
  },
  xoai: {
    name: 'Xoài',
    what: 'Mango',
    why: 'Overreacts to every answer you give.',
    n: 48,
    draw(m: Mood) {
      const o = new L(48, 48),
        R = ['#a82a3a', '#e0522f', '#f88424', '#ffae1f', '#ffd42e', '#fff27a']
      o.ell(24, 28, 18, 17, (x, y, nx, ny) => pick(R, 0.62 - nx * 0.24 - ny * 0.42 + (noise(x / 4, y / 4, 3) - 0.5) * 0.16))
      o.ell(30, 17, 11, 9, (x, y, nx, ny) => pick(R, 0.75 - nx * 0.3 - ny * 0.3 + (noise(x / 4, y / 4, 3) - 0.5) * 0.14))
      o.ell(15, 17, 4, 3, '#fffbd0')
      o.ell(20, 14, 1.6, 1, '#fff')
      o.line(33, 9, 35, 4, '#6b4a2a', 2)
      o.poly(
        [
          [35, 6],
          [41, 1],
          [47, 3],
          [43, 8],
          [37, 9],
        ],
        (x, y) => (y < 5 ? '#8fd84a' : '#3f9e4a'),
      )
      o.line(37, 7, 45, 3, '#d4f07a')
      o.outline('#2a0f24')
      const eye = (x: number, y: number, rx: number, ry: number, px: number, py: number) => {
        o.ell(x, y, rx + 1, ry + 1, '#c2452f')
        o.ell(x, y, rx, ry, (a, b, nx, ny) => (ny > 0.45 ? '#a8e0d0' : '#fff'))
        o.ell(x + px, y + py, rx * 0.55, ry * 0.55, (a, b, nx, ny) => (ny > 0.2 ? '#7a2f5a' : '#2a0f24'))
        o.rect(x + px - 1, y + py - 2, 2, 2, '#fff')
      }
      if (m === 'good') {
        eye(15, 24, 5, 6, 1, 1)
        eye(31, 23, 5.5, 6.5, -1, 1)
        o.poly(
          [
            [11, 32],
            [37, 31],
            [33, 41],
            [24, 44],
            [15, 41],
          ],
          '#4a0f2c',
        )
        o.rect(14, 32, 20, 3, '#fff')
        o.ell(24, 41, 6, 3, '#f0607a')
        o.line(10, 14, 17, 13, '#7a2a24', 2)
        o.line(29, 11, 37, 13, '#7a2a24', 2)
      } else if (m === 'bad') {
        eye(15, 24, 6, 7, 2, 2)
        eye(31, 24, 6, 7, -2, 2)
        o.rect(16, 36, 16, 6, '#4a0f2c')
        for (let x = 17; x < 31; x += 3) (o.rect(x, 37, 2, 2, '#fff'), o.rect(x, 40, 2, 1, '#fff'))
        o.line(8, 16, 17, 12, '#7a2a24', 2)
        o.line(28, 11, 38, 16, '#7a2a24', 2)
        o.ell(41, 22, 2, 3, '#8fe4f0')
      } else if (m === 'blink') {
        for (const x of [10, 26]) {
          o.ell(x + 5, 25, 5, 3, '#f88424')
          o.rect(x, 26, 11, 1, '#2a0f24')
        }
        o.line(18, 37, 29, 36, '#7a2a24', 2)
      } else {
        eye(15, 25, 5, 5, 1, 0)
        eye(31, 24, 5.5, 5, 1, 0)
        o.rect(9, 20, 12, 3, '#f88424')
        o.rect(25, 19, 13, 3, '#f88424')
        o.rect(9, 22, 12, 1, '#2a0f24')
        o.rect(25, 21, 13, 1, '#2a0f24')
        o.line(16, 36, 24, 38, '#7a2a24', 2)
        o.line(24, 38, 33, 34, '#7a2a24', 2)
        o.line(9, 17, 18, 16, '#7a2a24')
        o.line(27, 13, 37, 15, '#7a2a24', 2)
      }
      return o
    },
  },
  hutieu: {
    name: 'Thầy Hủ Tiếu',
    what: 'Noodle-soup sage',
    why: 'Ancient master. His beard is noodles.',
    n: 60,
    draw(m: Mood) {
      const o = new L(64, 64),
        N = ['#d9b98a', '#f3dfb4', '#fff6dc'],
        up = m === 'good' ? -5 : 0
      o.poly(
        [
          [20, 30],
          [44, 30],
          [55, 61],
          [9, 61],
        ],
        (x, y) => pick(['#1b2a5e', '#263f86', '#3560ae'], 0.62 - (x - 20) / 50 + (noise(x / 3, y / 9, 4) - 0.5) * 0.6),
      )
      for (const [x, y] of [
        [16, 55],
        [46, 50],
        [49, 58],
        [41, 40],
        [22, 46],
      ]) {
        o.set(x, y, '#ffd84f')
        o.set(x - 1, y + 1, '#ffd84f')
        o.set(x + 1, y + 1, '#ffd84f')
        o.set(x, y + 2, '#ffd84f')
      }
      o.rect(9, 60, 47, 2, '#ffd84f')
      o.poly(
        [
          [20, 36],
          [8, 44 + up],
          [11, 50 + up],
          [23, 44],
        ],
        '#263f86',
      )
      o.ell(9, 48 + up, 3, 3, '#e0a077')
      o.poly(
        [
          [44, 36],
          [55, 42 + up],
          [53, 48 + up],
          [42, 44],
        ],
        '#1b2a5e',
      )
      // chopstick staff
      o.line(3, 14 + up, 9, 60 + up, '#a83a35', 2)
      o.line(9, 13 + up, 11, 60 + up, '#d9604a', 2)
      o.ell(54, 46 + up, 3, 3, '#e0a077')
      o.ell(32, 30, 12, 9, '#e0a077')
      for (let i = 0; i < 13; i++) {
        const x = 22 + i * 1.7,
          len = 20 - Math.abs(i - 6) * 2.1 + hash(i, 1, 3) * 3
        for (let j = 0; j < len; j++) {
          const px = x + Math.sin(j / 2.6 + i * 1.3) * 1.3 + ((32 - x) * j) / 46
          o.set(px, 33 + j, N[(i + (j >> 2)) % 3])
          o.set(px + 1, 33 + j, N[(i + 1) % 2])
        }
      }
      for (const s of [-1, 1]) for (let j = 0; j < 13; j++) o.rect(32 + s * (3 + j), 33 + Math.sin(j / 3) * 2 + j * 0.35, 2, 2, N[j % 3])
      // bowl hat
      o.poly(
        [
          [10, 14],
          [54, 14],
          [47, 25],
          [41, 28],
          [23, 28],
          [17, 25],
        ],
        (x, y) => (x < 20 ? '#ffffff' : x > 45 ? '#a9bccf' : '#e6eef4'),
      )
      for (let x = 13; x < 51; x += 6) {
        o.rect(x, 18, 3, 1, '#2f6fd0')
        o.rect(x + 1, 19, 1, 2, '#2f6fd0')
      }
      o.rect(17, 24, 30, 1, '#2f6fd0')
      o.ell(32, 14, 22, 4.5, '#ffffff')
      o.ell(32, 14, 20, 3.4, '#c9773a')
      for (let i = 0; i < 9; i++) for (let x = 0; x < 14; x++) o.set(16 + i * 2.4 + x, 13 + Math.sin(x / 2 + i) * 1.8 - (i % 3), N[i % 3])
      for (const [x, y] of [
        [20, 11],
        [28, 9],
      ])
        o.poly(
          [
            [x, y],
            [x + 9, y - 2],
            [x + 10, y + 2],
            [x + 2, y + 4],
          ],
          (a, b) => ((a + b) % 5 === 0 ? '#f0b0a0' : '#a8584a'),
        )
      for (let i = 0; i < 7; i++) o.ell(39 + hash(i, 1, 8) * 10, 12 - hash(i, 2, 8) * 4, 1.8, 1.3, i % 2 ? '#5fc24f' : '#2f8a45')
      o.ell(47, 11, 2.6, 2, '#d8f07a')
      o.set(44, 8, '#ef3f45')
      o.set(45, 8, '#ef3f45')
      o.set(46, 9, '#ef3f45')
      o.outline(INK)
      for (const x of [27, 37]) {
        if (m === 'good' || m === 'blink') {
          o.rect(x - 3, 30, 7, 1, INK)
          if (m === 'good') {
            o.set(x - 3, 31, INK)
            o.set(x + 3, 31, INK)
            o.set(x - 3, 30, '#e0a077')
            o.set(x + 3, 30, '#e0a077')
          }
        } else {
          o.ell(x, 30, 3.6, 3.6, '#fff')
          o.rect(x + (m === 'bad' ? -1 : 0), m === 'bad' ? 31 : 30, 2, 2, INK)
        }
      }
      if (m === 'bad') {
        o.line(22, 25, 28, 27, INK, 2)
        o.line(42, 25, 36, 27, INK, 2)
      } else {
        o.rect(23, 25, 7, 1, N[2])
        o.rect(34, 25, 7, 1, N[2])
      }
      o.ell(32, 35, 2, 1.6, '#c97a5c')
      if (m === 'good') o.rect(30, 40, 5, 3, '#7a2f3a')
      return new L(60, 60).blit(o, 0, -3)
    },
  },
  com: {
    name: 'Cơm',
    what: 'Rice cooker robot',
    why: 'Calm and tidy. Lid pops when you get it right.',
    n: 30,
    draw(m: Mood) {
      const o = new L(30, 30),
        up = m === 'good' ? -3 : 0,
        r = '#e5484d',
        w = '#fff3e2',
        s = '#d9c3b8'
      if (up) o.rect(6, 8, 18, 3, '#fff')
      o.ell(15, 10 + up, 10, 5, (x, y, nx) => (y > 10 + up ? null : nx > 0.5 ? '#b22f45' : nx < -0.55 ? '#ff8a7a' : r))
      o.rect(12, 3 + up, 6, 2, '#4a2a48')
      o.rect(4, 11, 22, 13, (x, y) => (x > 22 ? s : w))
      o.rect(5, 24, 20, 2, (x) => (x > 22 ? s : w))
      o.rect(4, 11, 22, 1, '#b22f45')
      o.rect(1, m === 'good' ? 10 : 14, 3, 4, r)
      o.rect(26, m === 'good' ? 10 : 14, 3, 4, '#b22f45')
      o.rect(8, 26, 4, 2, '#4a2a48')
      o.rect(18, 26, 4, 2, '#4a2a48')
      o.rect(7, 13, 16, 8, '#2b2145')
      o.rect(7, 13, 16, 1, '#1a1330')
      for (const x of [9, 13, 17]) o.rect(x, 23, 3, 1, x === 13 ? (m === 'bad' ? r : '#4fbf6a') : s)
      o.outline(INK)
      if (m === 'good') {
        for (const [x, y] of [
          [7, 3],
          [8, 1],
          [22, 2],
          [23, 4],
          [21, 0],
        ])
          o.rect(x, y, 2, 1, '#e6f3f7')
      }
      const e = '#8ff0c0'
      if (m === 'good') {
        for (const x of [9, 18]) {
          o.set(x, 17, e)
          o.set(x + 1, 16, e)
          o.set(x + 2, 17, e)
        }
        o.rect(13, 18, 4, 2, e)
      } else if (m === 'bad') {
        for (const x of [9, 18]) {
          o.set(x, 15, e)
          o.set(x + 2, 15, e)
          o.set(x + 1, 16, e)
          o.set(x, 17, e)
          o.set(x + 2, 17, e)
        }
        o.rect(13, 19, 4, 1, e)
      } else {
        for (const x of [10, 18]) m === 'blink' ? o.rect(x, 17, 2, 1, e) : o.rect(x, 15, 2, 3, e)
        o.set(13, 18, e)
        o.rect(14, 19, 2, 1, e)
        o.set(16, 18, e)
      }
      return o
    },
  },
  cas: {
    name: 'Cát-sét',
    what: 'Cassette radio',
    why: 'Plays the audio, then scribbles notes.',
    n: 60,
    draw(m: Mood) {
      const o = new L(60, 60),
        up = m === 'good' ? -7 : 0
      o.line(18, 13, 18, 5, '#c9d4e4', 2)
      o.line(40, 13, 40, 5, '#c9d4e4', 2)
      o.rect(18, 4, 24, 3, '#eef4fa')
      o.poly(
        [
          [10, 18],
          [16, 12],
          [52, 12],
          [47, 18],
        ],
        '#ff9d7a',
      )
      o.poly(
        [
          [47, 18],
          [52, 12],
          [52, 39],
          [47, 45],
        ],
        (x, y) => (x > 49 ? '#7f2645' : '#a3324d'),
      )
      o.rect(10, 18, 38, 27, (x, y) => (y > 42 ? '#c23f4d' : '#ec5f58'))
      o.rect(10, 18, 38, 1, '#ffbf9d')
      o.rect(13, 21, 32, 14, '#2b1b3e')
      o.rect(14, 22, 30, 12, (x, y) => (y < 26 ? '#1f6e63' : y < 30 ? '#35a07e' : '#7fd48a'))
      for (const x of [16, 42]) {
        o.ell(x, 40, 3.4, 3.4, '#2b1b3e')
        o.ell(x, 40, 1.8, 1.8, '#f7d9a0')
        o.set(x, 40, '#2b1b3e')
        // The tape turns while he talks.
        if (m === 'talk') { o.set(x - 1, 39, '#2b1b3e'); o.set(x + 1, 41, '#2b1b3e') }
      }
      o.rect(22, 37, 14, 6, '#ffe9c0')
      for (let x = 23; x < 35; x += 3) o.rect(x, 38, 2, 4, x === 29 ? '#e5484d' : '#6b4a7c')
      for (const y of [22, 26, 30]) o.line(49, y + 1, 51, y - 1, '#5a1838')
      o.rect(18, 45, 4, 5, '#3a2a5c')
      o.rect(36, 45, 4, 5, '#3a2a5c')
      for (const x of [11, 31]) {
        o.poly(
          [
            [x, 50],
            [x + 13, 50],
            [x + 13, 56],
            [x - 1, 56],
          ],
          (a, b) => (b > 54 ? '#f4f7fa' : a > x + 9 ? '#1a5f95' : '#2f9be0'),
        )
        o.rect(x + 3, 51, 5, 1, '#fff')
        o.rect(x + 3, 53, 5, 1, '#fff')
      }
      o.line(10, 32, 5, 30 + up, '#3a2a5c', 3)
      o.poly(
        [
          [0, 24 + up],
          [8, 22 + up],
          [10, 30 + up],
          [3, 33 + up],
        ],
        (x) => (x > 6 ? '#d99a1f' : '#ffd84f'),
      )
      o.line(51, 30, 55, 35, '#3a2a5c', 3)
      o.poly(
        [
          [51, 34],
          [59, 33],
          [59, 42],
          [52, 42],
        ],
        (x) => (x > 56 ? '#d99a1f' : '#ffd84f'),
      )
      o.line(5, 22 + up, 9, 9 + up, '#4fb35c', 3)
      o.line(9, 8 + up, 10, 6 + up, '#f7d9a0', 2)
      o.set(10, 5 + up, INK)
      o.outline(INK)
      const e = '#0d2a30'
      if (m === 'good') {
        for (const x of [18, 34]) {
          o.line(x, 28, x + 2, 25, e, 2)
          o.line(x + 3, 25, x + 5, 28, e, 2)
        }
        o.rect(26, 29, 7, 3, e)
        o.rect(27, 31, 5, 1, '#ff8fa6')
      } else if (m === 'bad') {
        for (const x of [18, 34]) {
          o.line(x, 25, x + 4, 29, e, 2)
          o.line(x + 4, 25, x, 29, e, 2)
        }
        o.rect(26, 31, 7, 1, e)
      } else {
        for (const x of [20, 35]) m === 'blink' ? o.rect(x - 1, 27, 5, 1, e) : (o.rect(x, 24, 3, 6, e), o.set(x, 25, '#fff'))
        o.set(26, 30, e)
        o.rect(27, 31, 5, 1, e)
        o.set(32, 30, e)
        if (m === 'talk') { o.rect(27, 30, 5, 3, e); o.rect(28, 32, 3, 1, '#ff8fa6') }
      }
      return o
    },
  },
  ti: {
    name: 'Tí Xe Ôm',
    what: 'Motorbike kid',
    why: 'Small, fast, always about to leave.',
    n: 28,
    draw(m: Mood) {
      const o = new L(28, 28),
        s = '#e9b48c',
        up = m === 'good' ? -5 : 0
      o.rect(20, 16, 5, 2, '#e5484d')
      o.rect(23, m === 'bad' ? 18 : 15, 4, 2, '#b22f45')
      o.ell(14, 9, 9, 8, (x, y, nx) => (y > 14 ? null : nx > 0.55 ? '#d98a1f' : nx < -0.5 ? '#ffe58a' : '#ffc02e'))
      o.rect(12, 1, 3, 5, '#e5484d')
      o.rect(6, 10, 16, 6, s)
      o.rect(5, 8, 2, 7, '#ffc02e')
      o.rect(21, 8, 2, 7, '#d98a1f')
      o.rect(5, 4, 18, 5, '#3a2a5c')
      for (const x of [6, 15]) {
        o.rect(x, 5, 7, 3, '#5fd0e0')
        o.rect(x + 1, 5, 2, 1, '#fff')
        o.rect(x + 5, 7, 2, 1, '#2f8fb0')
      }
      o.rect(8, 16, 12, 2, '#e5484d')
      o.rect(8, 18, 12, 5, '#2f7fc0')
      o.rect(13, 18, 1, 5, '#a9e0f7')
      o.rect(17, 18, 3, 5, '#1f5a95')
      o.rect(5, 17 + up, 3, 4, '#2f7fc0')
      o.rect(5, up ? 11 : 21, 3, 2, s)
      o.rect(20, 18, 3, 3, '#1f5a95')
      o.rect(20, 21, 3, 2, s)
      o.rect(9, 23, 4, 3, '#4a3a68')
      o.rect(15, 23, 4, 3, '#4a3a68')
      o.outline(INK)
      o.rect(8, 13, 2, 1, '#ff8a80')
      o.rect(18, 13, 2, 1, '#ff8a80')
      if (m === 'good') {
        for (const x of [9, 16]) {
          o.set(x, 12, INK)
          o.set(x + 1, 11, INK)
          o.set(x + 2, 12, INK)
        }
        o.rect(12, 13, 4, 2, '#8a2f45')
      } else if (m === 'blink') {
        o.rect(10, 12, 2, 1, INK)
        o.rect(16, 12, 2, 1, INK)
        o.rect(13, 14, 2, 1, '#8a4a45')
      } else {
        o.rect(10, 11, 2, 2, INK)
        o.rect(16, 11, 2, 2, INK)
        m === 'bad' ? o.ell(14, 14, 1, 1, '#8a2f45') : o.rect(12, 14, 4, 1, '#8a4a45')
      }
      return o
    },
  },
}
