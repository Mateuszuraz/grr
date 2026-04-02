import { useState } from 'react'
import { GrrProblem, GrrAction } from '../hooks/useGrrStore'
import { deconstructWithAI } from '../lib/aiDeconstruct'
import { haptic } from '../lib/haptic'
import TagPicker from './TagPicker'
import DoneEffect from './DoneEffect'
import { GrrTag } from '../hooks/useGrrStore'

interface Props {
  problem: GrrProblem
  onUpdate: (patch: Partial<GrrProblem>) => void
  onToggleAction: (actionId: string) => void
  onDelete: () => void
  onBack: () => void
}

export default function ProblemDetail({ problem, onUpdate, onToggleAction, onDelete, onBack }: Props) {
  const [whys, setWhys] = useState<string[]>(
    problem.whys?.length ? [...problem.whys, '', '', ''].slice(0, 5) : ['', '', '', '', '']
  )
  const [rootCause, setRootCause] = useState(problem.rootCause || '')
  const [newAction, setNewAction] = useState('')
  const [insight, setInsight] = useState(problem.insight || '')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [showDone, setShowDone] = useState(false)

  const saveWhys = (next: string[]) => {
    setWhys(next)
    onUpdate({ whys: next.filter(Boolean), status: next.some(Boolean) ? 'deconstructed' : problem.status })
  }

  const updateWhy = (i: number, v: string) => {
    const next = [...whys]; next[i] = v; saveWhys(next)
  }

  const handleAI = async () => {
    const apiKey = localStorage.getItem('grr_gemini_key')
    if (!apiKey) {
      const k = window.prompt('Klucz Gemini API (zostanie zapisany lokalnie):')
      if (!k?.trim()) return
      localStorage.setItem('grr_gemini_key', k.trim())
    }
    const key = localStorage.getItem('grr_gemini_key')!
    setAiLoading(true)
    setAiError(null)
    try {
      const result = await deconstructWithAI(problem.title, key)
      const newWhys = [...result.whys, '', '', ''].slice(0, 5)
      setWhys(newWhys)
      setRootCause(result.rootCause)
      const newActions: GrrAction[] = result.actions.map(text => ({
        id: crypto.randomUUID(), text, done: false,
      }))
      onUpdate({
        whys: result.whys,
        rootCause: result.rootCause,
        actions: [...(problem.actions || []), ...newActions],
        status: 'deconstructed',
      })
    } catch {
      setAiError('Błąd AI. Sprawdź klucz API.')
    } finally {
      setAiLoading(false)
    }
  }

  const addAction = () => {
    if (!newAction.trim()) return
    const action: GrrAction = { id: crypto.randomUUID(), text: newAction.trim(), done: false }
    onUpdate({ actions: [...(problem.actions || []), action], status: 'actioned' })
    setNewAction('')
    haptic.save()
  }

  const saveInsight = () => {
    if (!insight.trim()) return
    onUpdate({ insight, status: 'closed', closedAt: Date.now() })
    haptic.done()
    setShowDone(true)
  }

  const actions = problem.actions || []
  const filledWhys = whys.filter(Boolean)

  return (
    <div style={s.root}>
      {showDone && <DoneEffect onDone={() => setShowDone(false)} />}
      {/* Header */}
      <div style={s.header}>
        <button onClick={onBack} style={s.back}>←</button>
        <p style={s.headerLabel}>dekonstrukcja</p>
        <button onClick={() => { if (confirm('Usuń?')) onDelete() }} style={s.del}>✕</button>
      </div>

      <div style={s.scroll}>
        {/* NODE 1 — PROBLEM */}
        <Node label="PROBLEM" index={1} active>
          <p style={n.problemText}>{problem.title}</p>
          <p style={n.meta}>{new Date(problem.timestamp).toLocaleString('pl-PL')}</p>
          <TagPicker
            value={problem.tag}
            onChange={(tag: GrrTag | undefined) => onUpdate({ tag })}
            compact
          />
        </Node>

        {/* NODE 2 — 5 DLACZEGO */}
        <Node label="5× DLACZEGO?" index={2} active={filledWhys.length > 0}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <p style={n.hint}>Drąż głębiej. Każde "dlaczego" prowadzi do następnego.</p>
            <button onClick={handleAI} disabled={aiLoading} style={n.aiBtn}>
              {aiLoading ? '...' : '✦ AI'}
            </button>
          </div>
          {aiError && <p style={{ fontSize: 11, color: '#e5000a', marginBottom: 4 }}>{aiError}</p>}
          {whys.map((w, i) => (
            <div key={i} style={n.whyRow}>
              <span style={n.whyNum}>{i + 1}</span>
              <input
                value={w}
                onChange={e => updateWhy(i, e.target.value)}
                placeholder={i === 0 ? 'Dlaczego to się stało?' : `Dlaczego ${i}?`}
                style={{
                  ...n.input,
                  opacity: i > 0 && !whys[i - 1] ? 0.3 : 1,
                }}
                disabled={i > 0 && !whys[i - 1]}
              />
            </div>
          ))}
        </Node>

        {/* NODE 3 — PRZYCZYNA GŁÓWNA */}
        <Node label="PRZYCZYNA GŁÓWNA" index={3} active={!!rootCause}>
          <textarea
            value={rootCause}
            onChange={e => {
              setRootCause(e.target.value)
              onUpdate({ rootCause: e.target.value })
            }}
            placeholder="Co tak naprawdę stoi za tym problemem?"
            style={n.textarea}
            rows={3}
          />
        </Node>

        {/* NODE 4 — AKCJE */}
        <Node label="AKCJE" index={4} active={actions.length > 0} last={!insight && problem.status !== 'closed'}>
          {actions.length === 0 && (
            <p style={n.hint}>Co konkretnie zrobisz?</p>
          )}
          {actions.map(a => (
            <button key={a.id} onClick={() => onToggleAction(a.id)} style={n.actionRow}>
              <span style={{
                ...n.checkbox,
                background: a.done ? '#e5000a' : 'transparent',
                borderColor: a.done ? '#e5000a' : '#2a2a2a',
              }}>
                {a.done && <span style={{ color: '#fff', fontSize: 10, lineHeight: 1 }}>✓</span>}
              </span>
              <span style={{
                fontSize: 14, color: a.done ? '#444' : '#c0c0c0',
                textDecoration: a.done ? 'line-through' : 'none',
                flex: 1, textAlign: 'left',
              }}>{a.text}</span>
            </button>
          ))}
          <div style={n.addRow}>
            <input
              value={newAction}
              onChange={e => setNewAction(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addAction()}
              placeholder="+ dodaj akcję"
              style={n.addInput}
            />
            {newAction.trim() && (
              <button onClick={addAction} style={n.addBtn}>→</button>
            )}
          </div>
        </Node>

        {/* NODE 5 — WNIOSKI */}
        <Node label="WNIOSKI" index={5} active={!!insight} last>
          {problem.status === 'closed' && (
            <p style={{ fontSize: 10, color: '#e5000a', letterSpacing: '0.1em', marginBottom: 8 }}>
              ZAMKNIĘTY {new Date(problem.closedAt!).toLocaleDateString('pl-PL')}
            </p>
          )}
          <textarea
            value={insight}
            onChange={e => setInsight(e.target.value)}
            placeholder="Czego się nauczyłeś? Co zrobisz inaczej?"
            style={n.textarea}
            rows={4}
          />
          {insight.trim() && insight !== problem.insight && (
            <button onClick={saveInsight} style={n.closeBtn}>
              {problem.status === 'closed' ? 'Zaktualizuj' : 'Zamknij problem ✓'}
            </button>
          )}
        </Node>
      </div>
    </div>
  )
}

// ── Node component ───────────────────────────────────────

function Node({ label, index, active, last, children }: {
  label: string
  index: number
  active?: boolean
  last?: boolean
  children: React.ReactNode
}) {
  return (
    <div style={{ display: 'flex', gap: 0 }}>
      {/* Left: line + dot */}
      <div style={nd.track}>
        <div style={{ ...nd.dot, background: active ? '#e5000a' : '#1e1e1e', boxShadow: active ? '0 0 8px #e5000a66' : 'none' }} />
        {!last && <div style={nd.line} />}
      </div>

      {/* Right: content */}
      <div style={nd.content}>
        <p style={{ ...nd.label, color: active ? '#e5000a' : '#2a2a2a' }}>{label}</p>
        <div style={nd.body}>{children}</div>
        {!last && <div style={{ height: 20 }} />}
      </div>
    </div>
  )
}

const nd: Record<string, React.CSSProperties> = {
  track: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    width: 32, flexShrink: 0,
  },
  dot: {
    width: 10, height: 10, borderRadius: '50%',
    flexShrink: 0, marginTop: 18, transition: 'all 0.3s',
  },
  line: {
    width: 1, flex: 1, background: '#1e1e1e', minHeight: 20,
  },
  content: { flex: 1, minWidth: 0, paddingRight: 4 },
  label: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 13,
    letterSpacing: '0.2em', marginTop: 14, marginBottom: 10,
    transition: 'color 0.3s',
  },
  body: { display: 'flex', flexDirection: 'column', gap: 8 },
}

const n: Record<string, React.CSSProperties> = {
  problemText: { fontSize: 17, fontWeight: 600, color: '#c0c0c0', lineHeight: 1.5 },
  meta: { fontSize: 11, color: '#333' },
  hint: { fontSize: 12, color: '#333', fontStyle: 'italic' },
  whyRow: { display: 'flex', alignItems: 'center', gap: 10 },
  whyNum: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, color: '#e5000a',
    width: 16, flexShrink: 0, lineHeight: 1,
  },
  input: {
    flex: 1, background: 'transparent', border: 'none',
    borderBottom: '1px solid #1e1e1e', color: '#c0c0c0',
    fontSize: 14, padding: '8px 0', outline: 'none',
    fontFamily: 'Space Grotesk, sans-serif',
    transition: 'opacity 0.2s',
  },
  textarea: {
    width: '100%', background: 'transparent', border: 'none',
    borderBottom: '1px solid #1e1e1e', color: '#c0c0c0',
    fontSize: 14, padding: '8px 0', outline: 'none',
    fontFamily: 'Space Grotesk, sans-serif', resize: 'none', lineHeight: 1.6,
  },
  actionRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '8px 0', borderBottom: '1px solid #0d0d0d',
    cursor: 'pointer', width: '100%', background: 'transparent',
  },
  checkbox: {
    width: 18, height: 18, borderRadius: 3, border: '1.5px solid',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, transition: 'all 0.15s',
  },
  addRow: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 },
  addInput: {
    flex: 1, background: 'transparent', border: 'none',
    borderBottom: '1px solid #1e1e1e', color: '#555',
    fontSize: 13, padding: '8px 0', outline: 'none',
    fontFamily: 'Space Grotesk, sans-serif',
  },
  addBtn: {
    color: '#e5000a', fontSize: 18, cursor: 'pointer', padding: '4px 0',
    fontWeight: 700,
  },
  aiBtn: {
    fontSize: 11, color: '#e5000a', border: '1px solid #e5000a22',
    borderRadius: 3, padding: '4px 8px', cursor: 'pointer',
    letterSpacing: '0.08em', fontWeight: 700, flexShrink: 0,
    background: 'transparent', transition: 'background 0.15s',
  },
  closeBtn: {
    marginTop: 8, padding: '12px 16px', background: '#e5000a',
    color: '#fff', borderRadius: 3, fontSize: 12, fontWeight: 700,
    letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer',
  },
}

const s: Record<string, React.CSSProperties> = {
  root: { flex: 1, display: 'flex', flexDirection: 'column', background: '#000' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 16px 0', flexShrink: 0,
  },
  back: { fontSize: 34, color: '#e5000a', padding: 8, cursor: 'pointer', fontWeight: 900 },
  headerLabel: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 14,
    letterSpacing: '0.25em', color: '#333', textTransform: 'uppercase',
  },
  del: { padding: 8, fontSize: 14, cursor: 'pointer', color: '#2a2a2a' },
  scroll: { flex: 1, overflowY: 'auto', padding: '16px 20px 80px 16px' },
}
