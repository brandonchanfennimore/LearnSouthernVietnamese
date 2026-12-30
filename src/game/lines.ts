/** What a teacher says back. English only, so nothing here needs a source. "Right" and "Not this time" stay in, so the words alone tell you. */
const RIGHT = ['Right.', 'Right, that’s the one.', 'Right. Next tape.', 'Right, exactly.', 'Right. You didn’t even blink.', 'Right. I’m writing that down.']
const STREAK: Record<number, string> = { 3: 'Right. Three in a row.', 5: 'Right. Five in a row, and my reels are spinning.', 8: 'Right. Eight in a row. Who’s teaching who?', 12: 'Right. Twelve in a row. Save some for the boss.' }
const WRONG = ['Not this time. I’ll play you that one again later.', 'Not this time. That one gets everybody, so it’s coming back.', 'Not this time. Look at it once more, and I’ll ask again.']
const BOSS_RIGHT = ['Right. Ow.', 'Right. That one hurt.', 'Right. Did I teach you that?', 'Right. Careful with my antenna.']
const BOSS_WRONG = ['Not this time. Point to me.', 'Not this time. I’m still standing.', 'Not this time. Rewind and try the next one.']

export type Voice = 'teacher' | 'boss'
/** n counts questions, so lines take turns. streak counts right answers in a row, this one included. */
export const rightLine = (voice: Voice, n: number, streak: number): string =>
  voice === 'boss' ? BOSS_RIGHT[n % BOSS_RIGHT.length] : STREAK[streak] ?? RIGHT[n % RIGHT.length]
export const wrongLine = (voice: Voice, n: number): string => { const l = voice === 'boss' ? BOSS_WRONG : WRONG; return l[n % l.length] }

/** A word from the teacher at the start, halfway and before the last question. */
export const aside = (done: number, total: number): string =>
  done === 0 ? 'My turn to ask. Take your time.' : total > 6 && done === Math.ceil(total / 2) ? 'Halfway. Shake out your ears.' : total > 3 && done === total - 1 ? 'Last one.' : ''
/** What he says about a word before you repeat it. */
export const repeatLine = (n: number, of: number): string =>
  n === 1 ? 'New words. I play it, then you say it out loud.' : n === of ? 'Last new word. Say it like you mean it.' : ['Listen, then say it.', 'Your turn after the tape.', 'Out loud, even if you feel silly.', 'Play it twice if you like.'][n % 4]
/** The boss after a fight. */
export const BOSS_BEATEN = 'You beat me with my own tapes, and I’m proud of it. Now go and use them on real people.'
export const BOSS_WINS = 'Good fight. You were closer than you think. Practice the ones that got away, then come back for me.'
export const missedLine = (missed: number): string =>
  missed ? `I put ${missed === 1 ? 'the one you missed' : `the ${missed} you missed`} in your review.` : 'You didn’t miss a single one.'
