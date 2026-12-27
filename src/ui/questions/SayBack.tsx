import { useEffect, useRef, useState } from 'react'
import { Listen } from '../Listen.tsx'
import { stopPlaying } from '../play.ts'
import type { QuestionProps } from './props.ts'

/** The recording lives in memory only and is dropped when the question goes away. */
export function SayBack({ q, phase, onAnswer, onSkip }: QuestionProps) {
  const [state, setState] = useState<'idle' | 'asking' | 'recording' | 'refused'>('idle')
  const [mine, setMine] = useState<string | null>(null)
  const recorder = useRef<MediaRecorder | null>(null), gone = useRef(false), url = useRef<string | null>(null)
  const open = phase !== 'reveal'

  const release = () => recorder.current?.stream.getTracks().forEach(t => t.stop())
  const drop = () => { if (url.current) URL.revokeObjectURL(url.current); url.current = null }
  useEffect(() => { gone.current = false; return () => { gone.current = true; release(); drop() } }, [])

  const record = async () => {
    stopPlaying()
    setState('asking')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (gone.current) return stream.getTracks().forEach(t => t.stop())
      const r = recorder.current = new MediaRecorder(stream), parts: Blob[] = []
      r.ondataavailable = e => parts.push(e.data)
      r.onstop = () => {
        release()
        if (gone.current) return
        drop()
        setMine(url.current = URL.createObjectURL(new Blob(parts, { type: r.mimeType })))
        setState('idle')
      }
      r.start()
      setState('recording')
    } catch {
      if (!gone.current) setState('refused')
    }
  }
  return (
    <>
      <p className="vi"><span lang="vi">{q.vi}</span> <span className="dim">{q.meaning}</span></p>
      <div className="actions">
        <Listen src={q.audio!} auto label="Play the original" onSkip={open ? onSkip : undefined} />
        {open && (state === 'recording'
          ? <button type="button" className="btn" onClick={() => recorder.current?.stop()}>Stop recording</button>
          : <button type="button" className={mine ? 'btn second' : 'btn'} disabled={state === 'asking'} onClick={() => void record()}>{mine ? 'Record again' : 'Record yourself'}</button>)}
        {mine && <Listen key={mine} src={mine} label="Play yours" />}
      </div>
      {state === 'refused' && open && <p role="alert">No microphone access. Allow it in your browser to record.</p>}
      {state === 'asking' && <p role="status">Your browser is asking to use the microphone.</p>}
      {/* An ignored permission prompt never answers, so there is always a way on. */}
      {open && (state === 'asking' || state === 'refused') && <div><button type="button" className="btn second" onClick={onSkip}>Skip</button></div>}
      {open && mine && state === 'idle' && (
        <div className="actions">
          <button type="button" className="btn" onClick={() => onAnswer(true)}>Sounded close</button>
          <button type="button" className="btn second" onClick={() => onAnswer(false, 'Listen again, then have another go.')}>Not yet</button>
        </div>
      )}
      {open && <p className="dim">Your recording is never saved or sent anywhere.</p>}
    </>
  )
}
