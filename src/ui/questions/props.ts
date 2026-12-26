import type { Question } from '../../game/questions.ts'
import type { Session } from '../../game/session.ts'

export interface QuestionProps {
  q: Question
  /** 'reveal' means answered: show what was right and take no more input. */
  phase: Session['phase']
  onAnswer(ok: boolean, note?: string): void
  onSkip(): void
}
