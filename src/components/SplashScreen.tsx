import { useEffect, useState } from 'react'

interface Props {
  onDone: () => void
}

export default function SplashScreen({ onDone }: Props) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in')

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 100)
    const t2 = setTimeout(() => setPhase('out'), 1600)
    const t3 = setTimeout(onDone, 2100)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onDone])

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 300,
      opacity: phase === 'out' ? 0 : 1,
      transition: phase === 'out' ? 'opacity 0.5s ease' : 'none',
      pointerEvents: 'none',
    }}>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0,
        transform: phase === 'in' ? 'scale(0.85)' : 'scale(1)',
        opacity: phase === 'in' ? 0 : 1,
        transition: 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease',
      }}>
        <h1 style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 'min(40vw, 160px)',
          color: '#e5000a',
          lineHeight: 1,
          letterSpacing: '0.01em',
        }}>
          Grr.
        </h1>
        <p style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 13, letterSpacing: '0.3em',
          color: '#222', marginTop: 8,
          opacity: phase === 'hold' ? 1 : 0,
          transition: 'opacity 0.4s ease 0.3s',
        }}>
          PDCA IN REAL LIFE
        </p>
      </div>
    </div>
  )
}
