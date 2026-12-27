const speaker = ['.....#', '....##', '...###', '.#####', '.#####', '.#####', '.#####', '...###', '....##', '.....#']
const beside = (right: string[]) => ['', ...speaker.map((row, i) => row + right[i])]
/** 12 by 12 drawings, one # per pixel. */
const ICONS = {
  sound: beside(['', '..#', '...#', '...#', '.#.#', '.#.#', '...#', '...#', '..#', '']),
  muted: beside(['', '', '', '.#..#', '..##', '..##', '.#..#', '', '', '']),
  gear: ['....####', '.##.####.##', '.##########', '..########', '####....####', '####....####', '####....####', '####....####', '..########', '.##########', '.##.####.##', '....####'],
  tick: ['', '', '..........##', '.........###', '........###', '.##....###', '.###..###', '..######', '...####', '....##'],
}

export const Icon = ({ name, size = 24 }: { name: keyof typeof ICONS; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d={ICONS[name].flatMap((row, y) => [...row].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')} />
  </svg>
)
