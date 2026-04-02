import { useState, useRef, useCallback } from 'react'

export type VoiceStatus = 'idle' | 'listening' | 'processing' | 'error'

export function useVoiceCapture(onResult: (text: string) => void) {
  const [status, setStatus] = useState<VoiceStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const recRef = useRef<any>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    recRef.current?.stop()
    recRef.current = null
    setStatus('idle')
  }, [])

  const start = useCallback(() => {
    setError(null)
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) {
      const t = window.prompt('Wpisz co Cię wkurzyło:')
      if (t?.trim()) onResult(t.trim())
      return
    }
    const rec = new SR()
    rec.lang = 'pl-PL'
    rec.interimResults = false
    recRef.current = rec
    setStatus('listening')
    timerRef.current = setTimeout(() => rec.stop(), 10000)

    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript
      setStatus('processing')
      setTimeout(() => { onResult(text); setStatus('idle') }, 200)
    }
    rec.onerror = (e: any) => {
      setError(e.error === 'not-allowed' ? 'Brak dostępu do mikrofonu' : 'Spróbuj ponownie')
      setStatus('error')
      setTimeout(() => setStatus('idle'), 2000)
    }
    rec.onend = () => { if (timerRef.current) clearTimeout(timerRef.current) }
    rec.start()
  }, [onResult])

  return { status, start, stop, error }
}
