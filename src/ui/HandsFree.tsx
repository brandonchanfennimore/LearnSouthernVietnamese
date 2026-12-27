import { useEffect, useState } from 'react'
import { shuffle } from '../game/questions.ts'
import type { Item } from '../shared/types.ts'
import { Unchecked } from './Ask.tsx'
import { playThrough, stopPlaying } from './play.ts'
import { Talk } from './Talk.tsx'

const wait = (ms: number) => new Promise(done => setTimeout(done, ms))

/** Loops over learned items: sound alone, a gap to repeat it aloud, then again with the words and meaning. */
export function HandsFree({ items, onBack }: { items: Item[]; onBack(): void }) {
  const [on, setOn] = useState(false)
  const [now, setNow] = useState<{ item: Item; shown: boolean } | null>(null)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    if (!on) return
    let live = true
    const stop = (why = '') => { setProblem(why); setOn(false) }
    const run = async () => {
      let failed = 0
      while (live) for (const item of shuffle(items, Math.random)) {
        setNow({ item, shown: false })
        const start = performance.now()
        const first = await playThrough(item.audio!)
        if (!live) return
        if (first === 'failed') {
          if (++failed >= items.length) return stop('The recordings won’t play.')
          continue
        }
        if (first !== 'played') return stop(first === 'blocked' ? 'Your browser blocked the sound. Press Start again.' : '')
        failed = 0
        await wait(performance.now() - start + 1200)
        if (!live) return
        setNow({ item, shown: true })
        const second = await playThrough(item.audio!)
        if (!live) return
        if (second === 'stopped') return stop()
        await wait(2500)
        if (!live) return
      }
    }
    void run()
    return () => { live = false; stopPlaying() }
  }, [on])

  return (
    <div className="narrow">
      <Talk who="cas">
      <h1>Listen hands-free</h1>
      <p>Each one plays twice. Work out the meaning the first time and say it aloud in the gap. The second time, the words appear.</p>
      <div className="heard">
        {now && (now.shown
          ? <><p className="vi" lang="vi">{now.item.vi}</p><p>{now.item.en} <Unchecked items={[now.item]} /></p></>
          : on && <p className="dim">Listen, then say it aloud.</p>)}
      </div>
      {problem && <p role="alert">{problem}</p>}
      <div className="actions">
        <button type="button" className="btn" onClick={() => { setProblem(''); setOn(!on) }}>{on ? 'Stop' : 'Start'}</button>
        <button type="button" className="btn second" onClick={onBack}>Back to all units</button>
      </div>
      </Talk>
    </div>
  )
}
