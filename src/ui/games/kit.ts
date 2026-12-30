import type { Played } from '../../game/games.ts'
import type { Course, Item } from '../../shared/types.ts'

export interface GameProps {
  items: Item[]; course: Course
  onDone(p: Played): void
  /** The teacher's face. */
  onMood(m: 'idle' | 'good' | 'bad'): void
  /** How far along, for the bar at the top. */
  onStep(done: number, of: number): void
  /** Words right first time and words missed so far, for when the game is left early. */
  onTally(clean: string[], missed: string[]): void
}
export const add = (list: string[], id: string) => list.includes(id) ? list : [...list, id]
