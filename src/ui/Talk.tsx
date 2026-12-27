import type { ReactNode } from 'react'
import type { Mood, TeacherId } from '../art/teachers.ts'
import { Scene } from './Scene.tsx'
import { Sprite } from './Sprite.tsx'

/** The teacher standing in the scene, with a dialogue box below. */
export const Talk = ({ who, mood, children }: { who: TeacherId; mood?: Exclude<Mood, 'blink'>; children: ReactNode }) => (
  <div>
    <section className="arena strip"><Scene world="mekong" /><div className="guide"><Sprite who={who} mood={mood} box={150} /></div></section>
    <div className="box">{children}</div>
  </div>
)
