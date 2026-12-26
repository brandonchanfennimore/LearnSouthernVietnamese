import { execFile } from 'node:child_process'
import { existsSync, globSync, mkdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { promisify } from 'node:util'
import { splitSettings } from './parse-lesson.ts'

const run = promisify(execFile)
export interface Job { id: string; source: string; link: string; start: number; end: number }
const LONGEST = 15, LOUDNESS = -20
/** Measure and cut the same mono mix. Without a fixed sample format ffmpeg mixes the two 3 dB apart. */
const MONO = 'aformat=sample_fmts=fltp:channel_layouts=mono'

function seconds(text: string): number | null {
  const m = text.match(/^(?:(\d+):(?=[0-5]?\d(?:\.|$)))?(\d+(?:\.\d+)?)$/)
  return m ? Number(m[1] ?? 0) * 60 + Number(m[2]) : null
}
const isYouTube = (link: string) => /^https:\/\/(www\.youtube\.com|youtu\.be)\//.test(link)

/** ponytail: plain comma split, no quoting. Ids, source names and times never hold commas. */
export function planClips(csv: string, sources: Record<string, { link: string; approved: boolean }>): { jobs: Job[]; problems: string[] } {
  const jobs: Job[] = [], problems: string[] = [], lines = new Map<string, number>()
  csv.split(/\r?\n/).forEach((text, i) => {
    if (!i || !text.trim()) return
    const say = (problem: string) => { problems.push(`line ${i + 1}: ${problem}`) }
    const cells = text.split(',').map(c => c.trim())
    if (cells.length !== 4) return say('expected id,source,start,end')
    const [id, source, from, to] = cells, s = Object.hasOwn(sources, source) ? sources[source] : null
    if (!/^u\d+-[a-z0-9-]+$/.test(id)) return say(`"${id}" is not an item id`)
    if (lines.has(id)) return say(`${id} is already on line ${lines.get(id)}`)
    lines.set(id, i + 1)
    if (!s) return say(`no source file called "${source}"`)
    if (!s.approved) return say(`"${source}" has not been approved by the owner`)
    if (!isYouTube(s.link)) return say(`"${source}" does not link to YouTube`)
    const start = seconds(from), end = seconds(to)
    if (start === null) return say(`"${from}" is not a time`)
    if (end === null) return say(`"${to}" is not a time`)
    if (end <= start) return say('the clip ends before it starts')
    if (end - start > LONGEST) return say(`the clip is longer than ${LONGEST} seconds`)
    jobs.push({ id, source, link: s.link, start, end })
  })
  return { jobs, problems }
}

export async function volume(file: string, start = 0, length = LONGEST): Promise<{ mean: number; max: number }> {
  const { stderr } = await run('ffmpeg', ['-hide_banner', '-ss', String(start), '-t', String(length), '-i', file, '-vn', '-af', `${MONO},volumedetect`, '-f', 'null', '-'])
  const read = (name: string) => Number(stderr.match(new RegExp(`${name}_volume: (-?[\\d.]+) dB`))?.[1] ?? NaN)
  return { mean: read('mean'), max: read('max') }
}

/** One gain for the whole clip, held under the peak. The loudnorm filter needs 3 seconds, longer than most words. */
export async function cut(from: string, start: number, end: number, to: string): Promise<void> {
  const { mean, max } = await volume(from, start, end - start)
  if (Number.isNaN(mean)) throw new Error(`${basename(to)}: no sound between ${start} and ${end} seconds`)
  const gain = Math.min(LOUDNESS - mean, -1 - max)
  await run('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(start), '-t', String(end - start), '-i', from, '-vn', '-af', `${MONO},volume=${gain.toFixed(1)}dB`, '-c:a', 'aac', '-b:a', '96k', to])
}

if (import.meta.main) {
  const sources = Object.fromEntries((existsSync('content/sources') ? globSync('*.md', { cwd: 'content/sources' }) : []).map(f => {
    const { settings } = splitSettings(readFileSync(join('content/sources', f), 'utf8'), f)
    return [basename(f, '.md'), { link: String(settings.link ?? ''), approved: settings.approved === 'yes' }]
  }))
  const { jobs, problems } = planClips(readFileSync('content/clips.csv', 'utf8'), sources)
  if (problems.length) {
    console.error(`content/clips.csv has ${problems.length} problem(s). Nothing was downloaded or cut.\n` + problems.map(p => `  ${p}`).join('\n'))
    process.exit(1)
  }
  mkdirSync('downloads', { recursive: true })
  mkdirSync('public/audio/clips', { recursive: true })
  try {
    for (const [source, link] of new Map(jobs.map(j => [j.source, j.link]))) {
      const file = join('downloads', `${source}.audio`)
      if (existsSync(file)) continue
      console.log(`Downloading the sound of ${source}`)
      await run('yt-dlp', ['--no-playlist', '-f', 'bestaudio', '-o', file, '--', link])
    }
    for (const j of jobs) await cut(join('downloads', `${j.source}.audio`), j.start, j.end, join('public/audio/clips', `${j.id}.m4a`))
    console.log(`Cut ${jobs.length} clips`)
  } catch (e) {
    console.error(`Stopped. ${(e as Error).message}`)
    process.exit(1)
  }
}
