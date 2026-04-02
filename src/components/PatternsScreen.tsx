import { useState } from 'react'
import { GrrProblem } from '../hooks/useGrrStore'

interface Props {
  problems: GrrProblem[]
  onBack: () => void
}

const SLOTS = [
  { key: 'noc',      label: 'NOC',      h: [0,1,2,3,4,5],         color: '#3a3a3a' },
  { key: 'ranek',    label: 'RANEK',    h: [6,7,8,9,10,11],        color: '#e5000a' },
  { key: 'poludnie', label: 'POŁUDNIE', h: [12,13,14,15,16,17],    color: '#e5000a' },
  { key: 'wieczor',  label: 'WIECZÓR',  h: [18,19,20,21,22,23],    color: '#3a3a3a' },
]

const STATUS_COLORS: Record<string, string> = {
  raw: '#e5000a',
  deconstructed: '#ff8c00',
  actioned: '#555',
  closed: '#222',
}

export default function PatternsScreen({ problems, onBack }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const total = problems.length
  const closed = problems.filter(p => p.status === 'closed').length
  const pending = problems.flatMap(p => p.actions || []).filter(a => !a.done).length

  const slots = SLOTS.map(slot => ({
    ...slot,
    items: problems.filter(p => slot.h.includes(new Date(p.timestamp).getHours())),
  }))

  const worst = [...slots].sort((a, b) => b.items.length - a.items.length)[0]

  return (
    <div style={s.root}>
      <div style={s.header}>
        <button onClick={onBack} style={s.back}>←</button>
        <p style={s.title}>Wzorce</p>
        <div style={{ width: 40 }} />
      </div>

      <div style={s.scroll}>
        {total === 0 ? (
          <div style={s.empty}>
            <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, color: '#222' }}>Za mało danych.</p>
            <p style={{ fontSize: 13, color: '#333', marginTop: 8 }}>Grr. więcej.</p>
          </div>
        ) : (
          <>
            {/* Stats strip */}
            <div style={s.strip}>
              <Strip num={total} label="grrs" />
              <div style={s.stripDiv} />
              <Strip num={closed} label="zamkn." accent />
              <div style={s.stripDiv} />
              <Strip num={pending} label="akcji" />
            </div>

            {/* Tree */}
            <div style={s.treeWrap}>
              {/* Root node */}
              <div style={s.rootNode}>
                <div style={s.rootDot} />
                <span style={s.rootLabel}>Grr.</span>
              </div>

              {/* Branches */}
              <div style={s.branches}>
                {slots.map((slot, si) => {
                  const isOpen = expanded === slot.key
                  const isWorst = slot.key === worst.key && slot.items.length > 0
                  const active = slot.items.length > 0

                  return (
                    <div key={slot.key} style={s.branch}>
                      {/* Connector line */}
                      <div style={{
                        ...s.branchLine,
                        borderColor: active ? (isWorst ? '#e5000a' : '#2a2a2a') : '#151515',
                      }} />

                      {/* Branch node */}
                      <button
                        onClick={() => active && setExpanded(isOpen ? null : slot.key)}
                        style={{
                          ...s.branchNode,
                          borderColor: isWorst ? '#e5000a' : active ? '#2a2a2a' : '#151515',
                          background: isWorst ? '#e5000a12' : '#0d0d0d',
                          cursor: active ? 'pointer' : 'default',
                        }}
                      >
                        <span style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: 13, letterSpacing: '0.15em',
                          color: isWorst ? '#e5000a' : active ? '#666' : '#222',
                        }}>
                          {slot.label}
                        </span>
                        <span style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: 22, color: isWorst ? '#e5000a' : active ? '#444' : '#1e1e1e',
                          lineHeight: 1,
                        }}>
                          {slot.items.length}
                        </span>
                        {active && (
                          <span style={{ fontSize: 10, color: '#333', transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'none' }}>
                            ▾
                          </span>
                        )}
                      </button>

                      {/* Leaves (problems) */}
                      {isOpen && (
                        <div style={s.leaves}>
                          {slot.items.map(p => (
                            <div
                              key={p.id}
                              style={{
                                ...s.leaf,
                                borderColor: hoveredId === p.id ? '#e5000a44' : '#1a1a1a',
                                background: hoveredId === p.id ? '#e5000a08' : 'transparent',
                              }}
                              onMouseEnter={() => setHoveredId(p.id)}
                              onMouseLeave={() => setHoveredId(null)}
                            >
                              <span style={{
                                width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                                background: STATUS_COLORS[p.status],
                                marginTop: 2,
                              }} />
                              <span style={{ fontSize: 12, color: '#555', lineHeight: 1.4, flex: 1 }}>
                                {p.title.length > 50 ? p.title.slice(0, 50) + '…' : p.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Legend */}
            <div style={s.legend}>
              {Object.entries(STATUS_COLORS).map(([key, color]) => (
                <div key={key} style={s.legendItem}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
                  <span style={{ fontSize: 10, color: '#333', letterSpacing: '0.06em' }}>{key}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Strip({ num, label, accent }: { num: number; label: string; accent?: boolean }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <span style={{
        fontFamily: "'Bebas Neue', sans-serif", fontSize: 32,
        color: accent ? '#e5000a' : '#c0c0c0', lineHeight: 1,
      }}>{num}</span>
      <span style={{ fontSize: 9, color: '#333', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{label}</span>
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
  title: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.1em' },
  scroll: { flex: 1, overflowY: 'auto', padding: '24px 20px 80px' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 80 },

  strip: {
    display: 'flex', alignItems: 'center',
    border: '1px solid #1a1a1a', borderRadius: 4,
    padding: '16px 0', marginBottom: 32,
  },
  stripDiv: { width: 1, height: 32, background: '#1a1a1a' },

  treeWrap: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start' },

  rootNode: {
    display: 'flex', alignItems: 'center', gap: 12,
    marginBottom: 0, paddingLeft: 4,
  },
  rootDot: {
    width: 12, height: 12, borderRadius: '50%',
    background: '#e5000a', boxShadow: '0 0 10px #e5000a66', flexShrink: 0,
  },
  rootLabel: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 28,
    color: '#e5000a', letterSpacing: '0.05em',
  },

  branches: {
    display: 'flex', flexDirection: 'column', gap: 0,
    paddingLeft: 10,
    borderLeft: '1px solid #1e1e1e',
    marginLeft: 9,
    paddingTop: 8, paddingBottom: 8,
  },
  branch: {
    display: 'flex', flexDirection: 'column',
  },
  branchLine: {
    width: 24, height: 0,
    borderTop: '1px solid',
    marginLeft: 0,
    alignSelf: 'flex-start',
    marginTop: 28,
    flexShrink: 0,
  },
  branchNode: {
    display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
    padding: '10px 14px', borderRadius: 4, border: '1px solid',
    marginLeft: 24, marginTop: -28,
    marginBottom: 12, gap: 2,
    transition: 'border-color 0.2s, background 0.2s',
    minWidth: 90,
  },
  leaves: {
    marginLeft: 24, marginBottom: 8,
    display: 'flex', flexDirection: 'column', gap: 0,
    borderLeft: '1px solid #1a1a1a', paddingLeft: 12,
    marginTop: -4,
  },
  leaf: {
    display: 'flex', alignItems: 'flex-start', gap: 8,
    padding: '8px 8px', border: '1px solid',
    borderRadius: 3, marginBottom: 4,
    transition: 'border-color 0.15s, background 0.15s',
  },

  legend: {
    display: 'flex', gap: 16, flexWrap: 'wrap',
    marginTop: 32, paddingTop: 20, borderTop: '1px solid #111',
  },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6 },
}
