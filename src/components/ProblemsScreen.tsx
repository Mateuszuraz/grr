import { GrrProblem, GrrStatus } from '../hooks/useGrrStore'

interface Props {
  problems: GrrProblem[]
  onSelect: (p: GrrProblem) => void
  onBack: () => void
}

const statusLabel: Record<GrrStatus, string> = {
  raw: 'nowy',
  deconstructed: 'zdekonstruowany',
  actioned: 'w akcji',
  closed: 'zamknięty',
}
const statusColor: Record<GrrStatus, string> = {
  raw: '#e5000a',
  deconstructed: '#ff8c00',
  actioned: '#0a84ff',
  closed: '#333',
}

function timeAgo(ts: number) {
  const d = Date.now() - ts
  if (d < 3600000) return `${Math.floor(d / 60000)}min`
  if (d < 86400000) return `${Math.floor(d / 3600000)}h`
  return `${Math.floor(d / 86400000)}d`
}

export default function ProblemsScreen({ problems, onSelect, onBack }: Props) {
  return (
    <div style={s.root}>
      <div style={s.header}>
        <button onClick={onBack} style={s.back}>←</button>
        <p style={s.title}>Moje Grry</p>
        <span style={s.count}>{problems.length}</span>
      </div>

      <div style={s.list}>
        {problems.length === 0 && (
          <div style={s.empty}>
            <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, color: '#222' }}>
              Czysto.
            </p>
            <p style={{ fontSize: 13, color: '#333', marginTop: 8 }}>Jeszcze nic Cię nie wkurzyło.</p>
          </div>
        )}
        {problems.map((p, i) => (
          <button key={p.id} onClick={() => onSelect(p)} style={s.item}>
            <div style={s.itemLeft}>
              <span style={{ ...s.dot, background: statusColor[p.status] }} />
            </div>
            <div style={s.itemBody}>
              <p style={{
                ...s.itemTitle,
                color: p.status === 'closed' ? '#444' : '#c0c0c0',
                textDecoration: p.status === 'closed' ? 'line-through' : 'none',
              }}>{p.title}</p>
              <p style={s.itemMeta}>
                <span style={{ color: statusColor[p.status], fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {statusLabel[p.status]}
                </span>
                <span style={{ color: '#333' }}> · {timeAgo(p.timestamp)}</span>
              </p>
            </div>
            <span style={s.arrow}>›</span>
          </button>
        ))}
      </div>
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
  title: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 22,
    letterSpacing: '0.1em', color: '#c0c0c0',
  },
  count: { fontSize: 13, color: '#333', fontWeight: 700, minWidth: 40, textAlign: 'right' },
  list: { flex: 1, overflowY: 'auto', padding: '16px 0' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh' },
  item: {
    width: '100%', display: 'flex', alignItems: 'center', gap: 12,
    padding: '16px 20px', borderBottom: '1px solid #0d0d0d',
    cursor: 'pointer', background: 'transparent', textAlign: 'left',
    transition: 'background 0.15s',
  },
  itemLeft: { display: 'flex', alignItems: 'flex-start', paddingTop: 3 },
  dot: { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  itemBody: { flex: 1, minWidth: 0 },
  itemTitle: { fontSize: 15, fontWeight: 500, lineHeight: 1.4, marginBottom: 4 },
  itemMeta: { fontSize: 12 },
  arrow: { color: '#333', fontSize: 20 },
}
