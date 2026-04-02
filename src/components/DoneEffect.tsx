import { useEffect, useState } from 'react'

interface Props {
  onDone: () => void
}

export default function DoneEffect({ onDone }: Props) {
  const [phase, setPhase] = useState<'flash' | 'text' | 'out'>('flash')

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('text'), 80)
    const t2 = setTimeout(() => setPhase('out'), 900)
    const t3 = setTimeout(onDone, 1300)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onDone])

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: phase === 'flash' ? '#e5000a' : '#000',
      transition: phase === 'flash' ? 'none' : 'background 0.15s ease',
      pointerEvents: 'none',
      opacity: phase === 'out' ? 0 : 1,
      transitionProperty: phase === 'out' ? 'opacity' : 'background',
      transitionDuration: phase === 'out' ? '0.4s' : '0.15s',
    }}>
      {phase !== 'flash' && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          transform: phase === 'text' ? 'scale(1)' : 'scale(0.9)',
          opacity: phase === 'out' ? 0 : 1,
          transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease',
        }}>
          <p style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(48px, 15vw, 80px)',
            color: '#e5000a',
            letterSpacing: '0.08em',
            lineHeight: 1,
          }}>
            ZAMKNIĘTE.
          </p>
          <div style={{ width: '100%', height: 2, background: '#e5000a', opacity: 0.3 }} />
        </div>
      )}
    </div>
  )
}
