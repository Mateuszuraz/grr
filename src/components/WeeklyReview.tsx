import { useState, useEffect } from 'react'
import { GrrProblem } from '../hooks/useGrrStore'

interface Props {
  problems: GrrProblem[]
  onBack: () => void
}

export default function WeeklyReview({ problems, onBack }: Props) {
  const [review, setReview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const weekProblems = problems.filter(p => {
    return Date.now() - p.timestamp < 7 * 24 * 60 * 60 * 1000
  })

  useEffect(() => {
    const cached = sessionStorage.getItem('grr_weekly_review')
    if (cached) setReview(cached)
  }, [])

  const generate = async () => {
    let apiKey = localStorage.getItem('grr_gemini_key')
    if (!apiKey) {
      const k = window.prompt('Klucz Gemini API:')
      if (!k?.trim()) return
      localStorage.setItem('grr_gemini_key', k.trim())
      apiKey = k.trim()
    }

    if (weekProblems.length === 0) {
      setReview('Brak problemów z tego tygodnia. Dobry tydzień! 🔥')
      return
    }

    setLoading(true)
    setError(null)

    const summary = weekProblems.map(p =>
      `- "${p.title}" [${p.tag || 'inne'}] status: ${p.status}${p.rootCause ? `, przyczyna: ${p.rootCause}` : ''}${p.insight ? `, wniosek: ${p.insight}` : ''}`
    ).join('\n')

    const prompt = `Jesteś coachem PDCA. Oto problemy użytkownika z tego tygodnia:

${summary}

Napisz krótkie, bezpośrednie podsumowanie tygodnia po polsku (max 5 zdań). Odpowiedz w formacie JSON:
{
  "headline": "jedno zdanie podsumowania tygodnia",
  "patterns": "jakie wzorce widzisz (1-2 zdania)",
  "wins": "co poszło dobrze (1 zdanie)",
  "focus": "jeden konkretny obszar do pracy w przyszłym tygodniu"
}`

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.8, maxOutputTokens: 400 },
          }),
        }
      )
      const data = await res.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
      const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      const parsed = JSON.parse(clean)
      const formatted = `${parsed.headline}\n\n📊 ${parsed.patterns}\n\n✓ ${parsed.wins}\n\n→ ${parsed.focus}`
      setReview(formatted)
      sessionStorage.setItem('grr_weekly_review', formatted)
    } catch {
      setError('Błąd AI. Sprawdź klucz API.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.root}>
      <div style={s.header}>
        <button onClick={onBack} style={s.back}>←</button>
        <p style={s.title}>Weekly Review</p>
        <div style={{ width: 40 }} />
      </div>

      <div style={s.scroll}>
        {/* Stats */}
        <div style={s.stats}>
          <div style={s.stat}>
            <span style={s.statNum}>{weekProblems.length}</span>
            <span style={s.statLabel}>problemów</span>
          </div>
          <div style={s.stat}>
            <span style={s.statNum}>{weekProblems.filter(p => p.status === 'closed').length}</span>
            <span style={s.statLabel}>zamknięte</span>
          </div>
          <div style={s.stat}>
            <span style={s.statNum}>{weekProblems.filter(p => p.actions?.some(a => a.done)).length}</span>
            <span style={s.statLabel}>z akcjami</span>
          </div>
        </div>

        {/* Week problems */}
        <p style={s.sectionLabel}>Ten tydzień</p>
        {weekProblems.length === 0 ? (
          <p style={s.empty}>Brak problemów z ostatnich 7 dni.</p>
        ) : (
          weekProblems.map(p => (
            <div key={p.id} style={s.item}>
              <span style={{
                width: 6, height: 6, borderRadius: '50%', flexShrink: 0, marginTop: 5,
                background: p.status === 'closed' ? '#333' : '#e5000a',
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, color: p.status === 'closed' ? '#444' : '#c0c0c0', lineHeight: 1.4 }}>
                  {p.title}
                </p>
                {p.tag && (
                  <span style={{ fontSize: 10, color: '#333', letterSpacing: '0.06em' }}>{p.tag}</span>
                )}
              </div>
              <span style={{
                fontSize: 10, color: '#333', letterSpacing: '0.06em',
                textTransform: 'uppercase', flexShrink: 0,
              }}>{p.status}</span>
            </div>
          ))
        )}

        {/* AI Review */}
        <div style={s.aiSection}>
          {!review && !loading && (
            <button onClick={generate} style={s.aiBtn}>
              ✦ Generuj AI Review
            </button>
          )}

          {loading && (
            <div style={s.loading}>
              <span style={s.loadingDot} />
              <span style={{ fontSize: 13, color: '#444' }}>AI analizuje tydzień...</span>
            </div>
          )}

          {error && <p style={{ fontSize: 12, color: '#e5000a' }}>{error}</p>}

          {review && (
            <div style={s.reviewCard}>
              <p style={s.reviewLabel}>✦ AI REVIEW</p>
              <p style={s.reviewText}>{review}</p>
              <button onClick={() => { setReview(null); sessionStorage.removeItem('grr_weekly_review') }} style={s.regenerate}>
                odśwież
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
      `}</style>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  root: { flex: 1, display: 'flex', flexDirection: 'column', background: '#000' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 20px 0', flexShrink: 0,
  },
  back: { fontSize: 34, color: '#e5000a', padding: 8, cursor: 'pointer', fontWeight: 900 },
  title: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.1em', color: '#c0c0c0' },
  scroll: { flex: 1, overflowY: 'auto', padding: '20px 20px 80px' },
  stats: { display: 'flex', gap: 8, marginBottom: 28 },
  stat: {
    flex: 1, background: '#0d0d0d', border: '1px solid #1a1a1a',
    borderRadius: 4, padding: '14px 12px',
    display: 'flex', flexDirection: 'column', gap: 3,
  },
  statNum: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 32,
    color: '#e5000a', lineHeight: 1,
  },
  statLabel: { fontSize: 9, color: '#333', textTransform: 'uppercase', letterSpacing: '0.1em' },
  sectionLabel: {
    fontSize: 10, color: '#333', letterSpacing: '0.15em',
    textTransform: 'uppercase', marginBottom: 12,
  },
  empty: { fontSize: 13, color: '#2a2a2a', fontStyle: 'italic', marginBottom: 24 },
  item: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    padding: '10px 0', borderBottom: '1px solid #0d0d0d',
  },
  aiSection: { marginTop: 32 },
  aiBtn: {
    width: '100%', padding: '16px', background: 'transparent',
    border: '1px solid #e5000a22', borderRadius: 4,
    color: '#e5000a', fontSize: 13, fontWeight: 700,
    letterSpacing: '0.1em', cursor: 'pointer',
    transition: 'background 0.2s',
  },
  loading: { display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0' },
  loadingDot: {
    width: 8, height: 8, borderRadius: '50%', background: '#e5000a',
    animation: 'blink 1s ease infinite',
  },
  reviewCard: {
    background: '#0d0d0d', border: '1px solid #1a1a1a',
    borderRadius: 4, padding: '20px',
  },
  reviewLabel: {
    fontSize: 10, color: '#e5000a', letterSpacing: '0.2em',
    textTransform: 'uppercase', marginBottom: 14, fontWeight: 700,
  },
  reviewText: {
    fontSize: 14, color: '#888', lineHeight: 1.8, whiteSpace: 'pre-line',
  },
  regenerate: {
    marginTop: 16, fontSize: 11, color: '#333', cursor: 'pointer',
    letterSpacing: '0.06em',
  },
}
