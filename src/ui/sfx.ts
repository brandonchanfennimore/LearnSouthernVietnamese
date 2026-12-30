/** Game sound effects, made in the browser from plain waves. No audio files. */
type Note = [hz: number, at: number, seconds: number, slideTo?: number]

const EFFECTS = {
  click: ['square', [[660, 0, .04]]],
  good: ['square', [[988, 0, .08], [1319, .08, .2]]],
  open: ['square', [[784, 0, .07], [1175, .07, .16]]],
  bad: ['square', [[196, 0, .12], [147, .12, .2]]],
  hit: ['sawtooth', [[880, 0, .16, 110], [1319, .16, .14]]],
  hurt: ['sawtooth', [[330, 0, .3, 65]]],
  win: ['square', [[523, 0, .11], [659, .11, .11], [784, .22, .11], [1047, .33, .36]]],
  lose: ['square', [[392, 0, .16], [330, .16, .16], [262, .32, .16], [196, .48, .4]]],
  level: ['square', [[523, 0, .08], [659, .08, .08], [784, .16, .08], [1047, .24, .08], [1319, .32, .08], [1568, .4, .4]]],
} satisfies Record<string, [OscillatorType, Note[]]>
export type Effect = keyof typeof EFFECTS

const VOLUME = .06 // Square waves are loud. This sits under the recordings.
const KEY = 'idsv.effects'

let on = (() => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } })()
let audio: AudioContext | null = null
let quietAt = 0

export const effectsOn = () => on
export function setEffects(to: boolean) {
  on = to
  try { localStorage.setItem(KEY, to ? 'on' : 'off') } catch { /* the choice lasts until the page closes */ }
}

/** Milliseconds until the current effect is over, so a recording can wait its turn. */
export const effectLeft = () => Math.max(0, quietAt - performance.now())

export function effect(name: Effect) {
  if (!on) return
  try {
    audio ??= new AudioContext()
    if (audio.state !== 'running') void audio.resume().catch(() => {})
    const [wave, notes] = EFFECTS[name] as [OscillatorType, Note[]]
    const now = audio.currentTime
    let length = 0
    for (const [hz, at, seconds, slideTo] of notes) {
      const tone = audio.createOscillator(), gain = audio.createGain(), start = now + at, end = start + seconds
      tone.type = wave
      tone.frequency.setValueAtTime(hz, start)
      if (slideTo) tone.frequency.exponentialRampToValueAtTime(slideTo, end)
      gain.gain.setValueAtTime(VOLUME, start)
      gain.gain.exponentialRampToValueAtTime(.001, end)
      tone.connect(gain).connect(audio.destination)
      tone.start(start)
      tone.stop(end)
      length = Math.max(length, at + seconds)
    }
    quietAt = performance.now() + length * 1000
  } catch { /* a browser without web audio plays the game silently */ }
}

/** A tick for every button, unless the button made its own sound or plays a recording. */
export function clickEffect(e: MouseEvent) {
  const button = e.target instanceof Element ? e.target.closest('button') : null
  if (button && button.ariaDisabled !== 'true' && !button.closest('.listen, .tap') && !effectLeft()) effect('click')
}
