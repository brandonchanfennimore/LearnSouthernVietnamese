import { useEffect, useRef, useState } from 'react'
import { parseImport, type Progress } from '../game/progress.ts'
import { effect, effectsOn, setEffects } from './sfx.ts'
import { setStill, useStillChoice } from './still.ts'
import { sure } from './sure.ts'

/** Opens over whatever is on screen, so a lesson in progress is still there afterwards. */
export function Settings({ open, onClose, progress, update, sound, setSound }: {
  open: boolean; onClose(): void
  progress: Progress; update: (p: Progress) => void; sound: boolean; setSound: (on: boolean) => void
}) {
  const still = useStillChoice()
  const [effects, showEffects] = useState(effectsOn)
  const [note, setNote] = useState('')
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!open) return box.current?.close()
    setNote('')
    box.current?.showModal()
  }, [open])
  const exportFile = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 1)], { type: 'application/json' }))
    a.download = 'LearnSouthernVietnamese-progress.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    setNote('Progress exported to your downloads folder.')
  }
  const importFile = async (input: HTMLInputElement) => {
    const file = input.files?.[0]
    if (!file) return
    const p = parseImport(await file.text())
    input.value = ''
    if (!p) return setNote('That file isn’t a progress export. Nothing was changed.')
    if (!await sure(`Replace your progress (${progress.xp} XP) with the one in this file (${p.xp} XP)?`, 'Replace', 'Keep mine')) return setNote('Nothing was changed.')
    update(p)
    setNote('Progress imported.')
  }
  return (
    <dialog ref={box} className="settings" aria-labelledby="settings" onClose={onClose}>
      <h2 id="settings">Settings</h2>
      <h3>Sound</h3>
      <label className="check"><input type="checkbox" checked={sound} onChange={e => setSound(e.target.checked)} /> Play recordings automatically</label>
      <label className="check"><input type="checkbox" checked={effects} onChange={e => { setEffects(e.target.checked); showEffects(e.target.checked); effect('good') }} /> Sound effects</label>
      <h3>Movement</h3>
      <label className="check"><input type="checkbox" checked={still} onChange={e => setStill(e.target.checked)} /> Keep scenes still</label>
      <p className="dim">Boats wait for you too, so that game has no time limit.</p>
      <h3>Your progress</h3>
      <p>Progress is saved in this browser only. Clearing browser data erases it, so export a copy now and then.</p>
      <div className="actions">
        <button className="btn second" onClick={exportFile}>Export progress</button>
        <label className="btn second file">Import progress<input type="file" accept="application/json,.json" onChange={e => void importFile(e.target)} /></label>
      </div>
      <p role="status">{note}</p>
      <button className="btn" onClick={onClose}>Done</button>
    </dialog>
  )
}
