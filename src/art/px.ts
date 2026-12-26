// Tiny pixel-art kit: layers, shaded shapes, noise.
export type Colour = string | null
/** x, y in the layer; nx, ny from -1 to 1 across the shape. */
export type Paint = Colour | ((x: number, y: number, nx: number, ny: number) => Colour)
type Point = number[]

export const hash = (x: number, y: number, s = 0): number => {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export const noise = (x: number, y: number, s = 0): number => {
  const a = Math.floor(x),
    b = Math.floor(y),
    u = x - a,
    v = y - b,
    f = (t: number) => t * t * (3 - 2 * t),
    m = (p: number, q: number, t: number) => p + (q - p) * t
  return m(m(hash(a, b, s), hash(a + 1, b, s), f(u)), m(hash(a, b + 1, s), hash(a + 1, b + 1, s), f(u)), f(v))
}
export const pick = (ramp: string[], v: number): string => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))]
export class L {
  w: number
  h: number
  p: Colour[]
  constructor(w: number, h: number) {
    this.w = w
    this.h = h
    this.p = new Array(w * h).fill(null)
  }
  get(x: number, y: number): Colour {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.p[y * this.w + x]
  }
  set(x: number, y: number, c: Paint, nx = 0, ny = 0): void {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    if (typeof c === 'function') c = c(x, y, nx, ny)
    if (c) this.p[y * this.w + x] = c
  }
  rect(x: number, y: number, w: number, h: number, c: Paint): this {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) this.set(x + i, y + j, c, w > 1 ? (i / (w - 1)) * 2 - 1 : 0, h > 1 ? (j / (h - 1)) * 2 - 1 : 0)
    return this
  }
  line(x0: number, y0: number, x1: number, y1: number, c: Paint, t = 1): this {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))))
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n,
        y = y0 + ((y1 - y0) * i) / n
      for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) this.set(Math.round(x) + a, Math.round(y) + b, c)
    }
    return this
  }
  ell(cx: number, cy: number, rx: number, ry: number, c: Paint, rough = 0, s = 1): this {
    for (let y = Math.floor(cy - ry * 1.4); y <= cy + ry * 1.4; y++)
      for (let x = Math.floor(cx - rx * 1.4); x <= cx + rx * 1.4; x++) {
        const nx = (x - cx) / rx,
          ny = (y - cy) / ry,
          d = nx * nx + ny * ny
        if (d <= 1 + (rough ? (noise(x / 2.3, y / 2.3, s) - 0.55) * rough : 0)) this.set(x, y, c, nx, ny)
      }
    return this
  }
  poly(pts: Point[], c: Paint): this {
    const ys = pts.map((p) => p[1]),
      xs = pts.map((p) => p[0]),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs)
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const k: number[] = [],
        yy = Math.min(Math.max(y, y0 + 0.01), y1 - 0.01)
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
          b = pts[(i + 1) % pts.length]
        if (a[1] <= yy !== b[1] <= yy) k.push(a[0] + ((yy - a[1]) * (b[0] - a[0])) / (b[1] - a[1]))
      }
      k.sort((a, b) => a - b)
      for (let i = 0; i + 1 < k.length; i += 2)
        for (let x = Math.round(k[i]); x <= Math.round(k[i + 1]); x++)
          this.set(x, y, c, ((x - x0) / Math.max(1, x1 - x0)) * 2 - 1, ((y - y0) / Math.max(1, y1 - y0)) * 2 - 1)
    }
    return this
  }
  outline(c: string): this {
    const q: Point[] = []
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) q.push([x, y])
    q.forEach(([x, y]) => this.set(x, y, c))
    return this
  }
  blit(o: L, dx = 0, dy = 0): this {
    for (let y = 0; y < o.h; y++)
      for (let x = 0; x < o.w; x++) {
        const c = o.p[y * o.w + x]
        if (c) this.set(x + dx, y + dy, c)
      }
    return this
  }
  mirror(): L {
    const o = new L(this.w, this.h)
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) o.p[y * this.w + x] = this.p[y * this.w + this.w - 1 - x]
    return o
  }
  paint(g: CanvasRenderingContext2D, dx = 0, dy = 0): void {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w;) {
        const c = this.p[y * this.w + x]
        let n = 1
        while (x + n < this.w && this.p[y * this.w + x + n] === c) n++
        if (c) {
          g.fillStyle = c
          g.fillRect(x + dx, y + dy, n, 1)
        }
        x += n
      }
  }
  canvas(): HTMLCanvasElement {
    const c = document.createElement('canvas')
    c.width = this.w
    c.height = this.h
    this.paint(c.getContext('2d')!)
    return c
  }
}
// light from upper left (or lx,ly); clustered by noise so tones form patches, not gradients
export const shade =
  (ramp: string[], { lx = -0.5, ly = -0.75, n = 0.25, sc = 3, s = 1, b = 0.5 } = {}) =>
  (x: number, y: number, nx: number, ny: number): string =>
    pick(ramp, b + (nx * lx + ny * ly) * 0.45 + (noise(x / sc, y / sc, s) - 0.5) * n * 2)
export const leaf = (ramp: string[], s = 1) => shade(ramp, { n: 0.55, sc: 2.4, s, lx: -0.35, ly: -0.8 })
