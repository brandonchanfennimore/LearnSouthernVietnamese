import { useRef, useState, type ComponentType, type ReactNode } from 'react'
import { frog, cargoBoat, phone, table } from '../art/toys.ts'
import { pad } from '../art/path.ts'
import { isReady, opensAfter, poolFor, type GameId } from '../game/games.ts'
import { missedLine } from '../game/lines.ts'
import { finishExtra, setBest, type Progress } from '../game/progress.ts'
import { today } from '../game/review.ts'
import type { Screen } from './App.tsx'
import { Art } from './Art.tsx'
import { course } from './course.ts'
import { Boats } from './games/Boats.tsx'
import { Hop } from './games/Hop.tsx'
import type { GameProps } from './games/kit.ts'
import { Tapes } from './games/Tapes.tsx'
import { VoiceLine } from './games/VoiceLine.tsx'
import { ToneShape } from './Marks.tsx'
import { useExit } from './nav.ts'
import { Results } from './Results.tsx'
import { Talk } from './Talk.tsx'
import { unitOf } from './units.ts'

const FROG = frog(), PAD = pad('done', false), BOAT = cargoBoat(1), PHONE = phone(), TABLE = table()
interface GameInfo { id: GameId; title: string; what: string; best(score: number, of: number): string; art: ReactNode; Play: ComponentType<GameProps> }
const GAMES: GameInfo[] = [
  { id: 'hop', title: 'Lily hop', what: 'Hear a word and jump to the pad that says it. Three splashes and you swim home.', best: (n, of) => `${n} dry hops out of ${of}.`, art: <span className="art-hop"><Art of={PAD} /><Art of={FROG} /></span>, Play: Hop },
  { id: 'line', title: 'Draw the voice', what: 'Hear a word and draw what the voice does: up, down, level or dipping.', best: (n, of) => `${n} out of ${of} drawn right first time.`, art: <ToneShape chart tone="hỏi" />, Play: VoiceLine },
  { id: 'boats', title: 'Load the boats', what: 'Boats drift past asking for a word. Type it in Vietnamese before they are gone.', best: (n, of) => `${n} out of ${of} boats loaded first time.`, art: <Art of={BOAT} />, Play: Boats },
  { id: 'tapes', title: 'Who is it for?', what: 'Send each line to the right place: your wife’s phone or her parents’ table.', best: (n, of) => `${n} out of ${of} sent to the right place.`, art: <><Art of={PHONE} /><Art of={TABLE} /></>, Play: Tapes },
]

/** The games that open with lesson n of a unit. */
export const openedBy = (unit: number, n: number) => GAMES.filter(g => opensAfter(course, unit, g.id) === n).map(g => g.title)

export function GameList({ unit, progress, go }: { unit: number; progress: Progress; go(s: Screen): void }) {
  return (
    <ul className="games">
      {GAMES.map(g => {
        const ready = isReady(course, unit, progress.lessons, g.id), after = opensAfter(course, unit, g.id), best = progress.best?.[`${unit}-${g.id}`]
        return (
          <li key={g.id} className={ready ? '' : 'locked'}>
            <span className="game-art" aria-hidden="true">{g.art}</span>
            <div>
              <h2>{g.title}</h2>
              <p>{g.what}</p>
              {ready ? <div className="actions"><button type="button" className="btn" aria-label={`Play ${g.title}`} onClick={() => go({ at: 'game', unit, game: g.id })}>Play</button>{best !== undefined && <span>Best score {best}</span>}</div>
                : <p className="dim">{after ? `Opens after lesson ${after}` : 'Not in this unit'}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

interface Props { unit: number; game: GameId; progress: Progress; update(p: Progress): void; go(s: Screen): void }
export function Game(props: Props) {
  const [round, setRound] = useState(0)
  return <Round key={round} {...props} again={() => setRound(round + 1)} />
}

function Round({ unit, game, progress, update, go, again }: Props & { again(): void }) {
  const info = GAMES.find(g => g.id === game)!, who = unitOf(unit).teacher
  const [items] = useState(() => poolFor(course, unit, progress.lessons))
  const [mood, setMood] = useState<'idle' | 'good' | 'bad'>('idle')
  const [[done, of], setStep] = useState([0, 1])
  const [end, setEnd] = useState<{ before: Progress; after: Progress; missed: string[]; says: string; lost: boolean } | null>(null)
  const tally = useRef({ clean: [] as string[], missed: [] as string[] })
  const back = () => go({ at: 'unit', unit, tab: 'games' })
  // Only the score is lost by leaving. The words answered so far still count.
  useExit(end ? null : { save: () => {
    const { clean, missed } = tally.current
    if (clean.length || missed.length) update(finishExtra(progress, clean.filter(id => !missed.includes(id)), missed, today()))
  } })
  if (end) return (
    <Results title={info.title} who={who} mood={end.lost ? 'bad' : 'good'} {...end}>
      <button type="button" className="btn" onClick={again}>Play again</button>
      <button type="button" className="btn second" onClick={back}>All games</button>
    </Results>
  )
  return (
    <div className="narrow run">
      <Talk who={who} mood={mood} says={done} top={<progress value={done} max={of} aria-label={`${info.title}, how far along`}>{done} of {of}</progress>}>
        <div className="play">
          <h1 className="sr">{info.title}</h1>
          <info.Play items={items} course={course} onMood={setMood} onStep={(n, all) => setStep([n, all])} onTally={(clean, missed) => { tally.current = { clean, missed } }} onDone={p => {
            const key = `${unit}-${game}`, old = progress.best?.[key]
            const after = setBest(finishExtra(progress, p.clean, p.missed, today()), key, p.score)
            update(after)
            const record = old !== undefined && p.score > old ? 'A new best. ' : old !== undefined && p.score < old ? `Your best is ${old}. ` : ''
            setEnd({ before: progress, after, missed: p.missed, lost: p.score * 2 < p.of, says: `${p.reached ? `You got to row ${p.reached} of ${p.of}. ` : ''}${p.reached ? `Dry hops: ${p.score}.` : info.best(p.score, p.of)} ${record}${missedLine(p.missed.length)}` })
          }} />
        </div>
      </Talk>
      <button type="button" className="btn second leave" onClick={back}>Leave the game</button>
    </div>
  )
}
