import { useState } from 'react'

interface Props {
  onDone: () => void
}

const SLIDES = [
  {
    num: '01',
    title: 'Grr.',
    body: 'Coś Cię wkurzyło. Zamiast zapomnieć — złap to. Głosem albo tekstem. Zajmuje 3 sekundy.',
    cta: null,
  },
  {
    num: '02',
    title: 'Rozłóż.',
    body: 'Każdy problem ma głębszą przyczynę. 5× Dlaczego? dociera do sedna. AI pomoże jeśli chcesz.',
    cta: null,
  },
  {
    num: '03',
    title: 'Działaj.',
    body: 'Zdefiniuj akcje. Zapisz wnioski. Zamknij problem. PDCA w życiu codziennym — z pazurem.',
    cta: 'Zaczynam',
  },
]

export default function Onboarding({ onDone }: Props) {
  const [slide, setSlide] = useState(0)
  const current = SLIDES[slide]
  const isLast = slide === SLIDES.length - 1

  return (
    <div style={s.root}>
      {/* Skip */}
      <button onClick={onDone} style={s.skip}>pomiń</button>

      {/* Slide number */}
      <p style={s.num}>{current.num} / 0{SLIDES.length}</p>

      {/* Content */}
      <div style={s.content}>
        <h1 style={s.title}>{current.title}</h1>
        <p style={s.body}>{current.body}</p>
      </div>

      {/* Dots */}
      <div style={s.dots}>
        {SLIDES.map((_, i) => (
          <div key={i} style={{
            ...s.dot,
            background: i === slide ? '#e5000a' : '#222',
            width: i === slide ? 20 : 6,
          }} />
        ))}
      </div>

      {/* CTA */}
      <div style={s.bottom}>
        {isLast ? (
          <button onClick={onDone} style={s.btn}>
            {current.cta}
          </button>
        ) : (
          <button onClick={() => setSlide(s2 => s2 + 1)} style={s.btn}>
            Dalej →
          </button>
        )}
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  root: {
    position: 'fixed', inset: 0, background: '#000',
    display: 'flex', flexDirection: 'column',
    padding: '24px 32px 48px',
    zIndex: 200,
  },
  skip: {
    alignSelf: 'flex-end', fontSize: 12, color: '#333',
    letterSpacing: '0.08em', textTransform: 'uppercase',
    cursor: 'pointer', padding: '4px 0',
  },
  num: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 13, color: '#2a2a2a', letterSpacing: '0.2em',
    marginTop: 8,
  },
  content: {
    flex: 1, display: 'flex', flexDirection: 'column',
    justifyContent: 'center', gap: 24,
    animation: 'fadeUp 0.4s ease',
  },
  title: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 'clamp(72px, 20vw, 120px)',
    color: '#e5000a', lineHeight: 1,
    letterSpacing: '0.01em',
  },
  body: {
    fontSize: 18, color: '#666', lineHeight: 1.7,
    fontWeight: 400, maxWidth: 320,
  },
  dots: {
    display: 'flex', gap: 6, alignItems: 'center',
    marginBottom: 32,
  },
  dot: {
    height: 6, borderRadius: 3,
    transition: 'all 0.3s ease',
  },
  bottom: {},
  btn: {
    width: '100%', padding: '18px 24px',
    background: '#e5000a', color: '#fff',
    borderRadius: 4, fontSize: 14, fontWeight: 700,
    letterSpacing: '0.1em', textTransform: 'uppercase',
    cursor: 'pointer',
  },
}
