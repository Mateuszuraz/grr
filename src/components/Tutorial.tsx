import { useState } from 'react'
import { haptic } from '../lib/haptic'

interface Props {
  onDone: () => void
}

const EXAMPLE_PROBLEM = 'Znowu się spóźniłem na spotkanie'

const STEPS = [
  {
    node: '01 — PROBLEM',
    title: 'Złap problem',
    hint: 'Coś Cię wkurzyło. Zapisujesz to głosem lub tekstem. Bez analizy — po prostu wyrzuć to z siebie.',
    example: `"${EXAMPLE_PROBLEM}"`,
    action: 'Rozumiem →',
    color: '#e5000a',
  },
  {
    node: '02 — 5× DLACZEGO?',
    title: 'Drąż głębiej',
    hint: 'Każde "dlaczego?" odkrywa głębszą warstwę. Nie zatrzymuj się na objawie.',
    example: null,
    whys: [
      { q: 'Dlaczego się spóźniłem?', a: 'Bo źle oceniłem czas dojazdu.' },
      { q: 'Dlaczego źle oceniłem?', a: 'Bo nie sprawdziłem korków.' },
      { q: 'Dlaczego nie sprawdziłem?', a: 'Bo wychodzę zawsze "na ostatnią chwilę".' },
      { q: 'Dlaczego tak robię?', a: 'Bo nie mam buforu czasu w planie dnia.' },
      { q: 'Dlaczego brak buforu?', a: 'Bo planuję optymistycznie, nie realistycznie.' },
    ],
    action: 'Dalej →',
    color: '#e5000a',
  },
  {
    node: '03 — PRZYCZYNA GŁÓWNA',
    title: 'Sedno problemu',
    hint: 'Po 5 WHY widzisz prawdziwą przyczynę — nie objaw, ale źródło.',
    example: '"Planuję optymistycznie — nie zostawiam buforu na nieprzewidziane."',
    action: 'Rozumiem →',
    color: '#e5000a',
  },
  {
    node: '04 — AKCJE',
    title: 'Co konkretnie zrobisz?',
    hint: 'Nie "postaram się" — tylko konkretne działania, które możesz zrobić dziś lub w tym tygodniu.',
    example: null,
    actions: [
      '□ Dodaj 15 min buforu do każdego spotkania w kalendarzu',
      '□ Sprawdzaj Google Maps 30 min przed wyjściem',
      '□ Ustaw alarm "wychodzę" 20 min wcześniej',
    ],
    action: 'Dalej →',
    color: '#e5000a',
  },
  {
    node: '05 — WNIOSKI',
    title: 'Czego się nauczyłeś?',
    hint: 'Zamknięcie problemu to moment refleksji. Co teraz wiesz, czego wcześniej nie wiedziałeś?',
    example: '"Mój problem to nie korki — to brak buforu w planowaniu. Zmieniam nawyk, nie trasę."',
    action: 'Zamknij problem ✓',
    color: '#e5000a',
  },
]

export default function Tutorial({ onDone }: Props) {
  const [step, setStep] = useState(0)
  const [whyStep, setWhyStep] = useState(0)
  const current = STEPS[step]
  const isLast = step === STEPS.length - 1
  const isWhyStep = step === 1

  const next = () => {
    haptic.tap()
    if (isWhyStep && whyStep < (current.whys?.length ?? 0) - 1) {
      setWhyStep(w => w + 1)
      return
    }
    if (isLast) { onDone(); return }
    setStep(s => s + 1)
    setWhyStep(0)
  }

  const progress = isWhyStep
    ? (step + whyStep / (current.whys?.length ?? 1)) / STEPS.length
    : step / STEPS.length

  return (
    <div style={s.root}>
      {/* Progress bar */}
      <div style={s.progressTrack}>
        <div style={{
          ...s.progressBar,
          width: `${Math.min((isLast ? 1 : progress) * 100, 100)}%`,
          transition: 'width 0.4s ease',
        }} />
      </div>

      {/* Skip */}
      <button onClick={onDone} style={s.skip}>pomiń</button>

      <div style={s.body}>
        {/* Node label */}
        <p style={s.nodeLabel}>{current.node}</p>

        {/* Title */}
        <h2 style={s.title}>{current.title}</h2>

        {/* Hint */}
        <p style={s.hint}>{current.hint}</p>

        {/* Example / interactive content */}
        <div style={s.card}>
          {/* WHY step - interactive */}
          {isWhyStep && current.whys && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {current.whys.slice(0, whyStep + 1).map((why, i) => (
                <div key={i} style={{
                  ...s.whyRow,
                  opacity: i === whyStep ? 1 : 0.3,
                }}>
                  <div style={s.whyLeft}>
                    <span style={s.whyNum}>{i + 1}</span>
                    {i < (current.whys?.length ?? 0) - 1 && <div style={s.whyLine} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={s.whyQ}>{why.q}</p>
                    {i === whyStep && (
                      <p style={{ ...s.whyA, animation: 'fadeIn 0.3s ease' }}>{why.a}</p>
                    )}
                    {i < whyStep && (
                      <p style={s.whyA}>{why.a}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Actions step */}
          {step === 3 && current.actions && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {current.actions.map((a, i) => (
                <p key={i} style={{ fontSize: 14, color: '#888', lineHeight: 1.5, letterSpacing: '0.01em' }}>
                  {a}
                </p>
              ))}
            </div>
          )}

          {/* Text example */}
          {current.example && (
            <p style={s.example}>{current.example}</p>
          )}
        </div>

        {/* Problem label at top of card for step 0 */}
        {step === 0 && (
          <p style={s.problemBadge}>{EXAMPLE_PROBLEM}</p>
        )}
      </div>

      {/* CTA */}
      <div style={s.footer}>
        <p style={s.stepCount}>
          {isWhyStep
            ? `${whyStep + 1} / ${current.whys?.length} dlaczego`
            : `${step + 1} / ${STEPS.length}`}
        </p>
        <button onClick={next} style={s.btn}>
          {isWhyStep && whyStep < (current.whys?.length ?? 0) - 1
            ? 'Następne dlaczego →'
            : current.action}
        </button>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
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
    zIndex: 200, overflowY: 'auto',
  },
  progressTrack: {
    height: 2, background: '#111', flexShrink: 0,
  },
  progressBar: {
    height: '100%', background: '#e5000a',
  },
  skip: {
    position: 'absolute', top: 16, right: 20,
    fontSize: 11, color: '#2a2a2a', letterSpacing: '0.08em',
    textTransform: 'uppercase', cursor: 'pointer',
    padding: '4px 0',
  },
  body: {
    flex: 1, padding: '48px 28px 20px',
    display: 'flex', flexDirection: 'column', gap: 20,
  },
  nodeLabel: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 12, color: '#e5000a', letterSpacing: '0.25em',
  },
  title: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 'clamp(36px, 10vw, 52px)',
    color: '#c0c0c0', lineHeight: 1, letterSpacing: '0.02em',
  },
  hint: {
    fontSize: 15, color: '#555', lineHeight: 1.7, fontWeight: 400,
  },
  card: {
    background: '#0d0d0d', border: '1px solid #1a1a1a',
    borderRadius: 4, padding: '20px',
    flex: 1,
  },
  example: {
    fontSize: 15, color: '#888', lineHeight: 1.7,
    fontStyle: 'italic',
  },
  problemBadge: {
    fontSize: 13, color: '#333', fontStyle: 'italic',
    textAlign: 'center',
  },
  whyRow: {
    display: 'flex', gap: 12, paddingBottom: 12,
    transition: 'opacity 0.3s',
  },
  whyLeft: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    width: 20, flexShrink: 0,
  },
  whyNum: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 18, color: '#e5000a', lineHeight: 1, flexShrink: 0,
  },
  whyLine: {
    width: 1, flex: 1, background: '#1e1e1e', marginTop: 4, minHeight: 12,
  },
  whyQ: {
    fontSize: 12, color: '#444', marginBottom: 4,
    letterSpacing: '0.03em',
  },
  whyA: {
    fontSize: 14, color: '#c0c0c0', lineHeight: 1.5, fontWeight: 500,
  },
  footer: {
    padding: '16px 28px 48px',
    display: 'flex', flexDirection: 'column', gap: 12,
    flexShrink: 0,
  },
  stepCount: {
    fontSize: 10, color: '#2a2a2a', letterSpacing: '0.1em',
    textTransform: 'uppercase', textAlign: 'center',
  },
  btn: {
    padding: '18px 24px', background: '#e5000a', color: '#fff',
    borderRadius: 4, fontSize: 14, fontWeight: 700,
    letterSpacing: '0.08em', textTransform: 'uppercase',
    cursor: 'pointer', width: '100%',
  },
}
