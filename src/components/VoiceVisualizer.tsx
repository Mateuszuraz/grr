import { useEffect, useRef } from 'react'

interface Props {
  active: boolean
}

const BAR_COUNT = 9

export default function VoiceVisualizer({ active }: Props) {
  const barsRef = useRef<(HTMLDivElement | null)[]>(Array.from({ length: BAR_COUNT }, () => null))
  const animRef = useRef<number | undefined>(undefined)
  const heightsRef = useRef<number[]>(new Array(BAR_COUNT).fill(4))
  const targetsRef = useRef<number[]>(new Array(BAR_COUNT).fill(4))

  useEffect(() => {
    if (!active) {
      // Reset all bars to minimum
      barsRef.current.forEach(b => {
        if (b) b.style.height = '4px'
      })
      if (animRef.current) cancelAnimationFrame(animRef.current)
      return
    }

    const animate = () => {
      // Randomly update targets
      targetsRef.current = targetsRef.current.map((t, i) => {
        if (Math.random() < 0.15) {
          // Middle bars more active
          const center = Math.abs(i - Math.floor(BAR_COUNT / 2))
          const maxH = Math.max(8, 56 - center * 8)
          return 4 + Math.random() * maxH
        }
        return t
      })

      // Ease towards targets
      heightsRef.current = heightsRef.current.map((h, i) => {
        const t = targetsRef.current[i]
        return h + (t - h) * 0.12
      })

      barsRef.current.forEach((b, i) => {
        if (b) b.style.height = `${heightsRef.current[i]}px`
      })

      animRef.current = requestAnimationFrame(animate)
    }

    animRef.current = requestAnimationFrame(animate)
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [active])

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 4, height: 64,
      opacity: active ? 1 : 0,
      transition: 'opacity 0.3s ease',
    }}>
      {Array.from({ length: BAR_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={el => { barsRef.current[i] = el }}
          style={{
            width: 3,
            height: 4,
            borderRadius: 2,
            background: '#e5000a',
            transition: 'none',
            flexShrink: 0,
          }}
        />
      ))}
    </div>
  )
}
