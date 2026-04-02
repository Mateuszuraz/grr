import { GrrProblem } from '../hooks/useGrrStore'

interface Props {
  problems: GrrProblem[]
  onSelectProblem: (p: GrrProblem) => void
  onToggle: (problemId: string, actionId: string) => void
  onBack: () => void
}

export default function ActionsScreen({ problems, onSelectProblem, onToggle, onBack }: Props) {
  const allActions = problems
    .filter(p => p.actions && p.actions.length > 0)
    .flatMap(p => (p.actions || []).map(a => ({ ...a, problem: p })))

  const pending = allActions.filter(a => !a.done)
  const done = allActions.filter(a => a.done)

  return (
    <div style={s.root}>
      <div style={s.header}>
        <button onClick={onBack} style={s.back}>←</button>
        <p style={s.title}>Akcje</p>
        <span style={{ minWidth: 40, textAlign: 'right', fontSize: 13, color: '#333', fontWeight: 700 }}>
          {pending.length > 0 ? `${pending.length} todo` : ''}
        </span>
      </div>

      <div style={s.list}>
        {allActions.length === 0 && (
          <div style={s.empty}>
            <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, color: '#222' }}>Czysto.</p>
            <p style={{ fontSize: 13, color: '#333', marginTop: 8 }}>Brak akcji do zrobienia.</p>
          </div>
        )}

        {pending.length > 0 && (
          <>
            <p style={s.section}>Do zrobienia</p>
            {pending.map(a => (
              <ActionRow
                key={a.id}
                action={a}
                onToggle={() => onToggle(a.problem.id, a.id)}
                onProblemClick={() => onSelectProblem(a.problem)}
              />
            ))}
          </>
        )}

        {done.length > 0 && (
          <>
            <p style={{ ...s.section, marginTop: 24 }}>Zrobione</p>
            {done.map(a => (
              <ActionRow
                key={a.id}
                action={a}
                onToggle={() => onToggle(a.problem.id, a.id)}
                onProblemClick={() => onSelectProblem(a.problem)}
              />
            ))}
          </>
        )}
      </div>
    </div>
  )
}

interface ActionItem {
  id: string
  text: string
  done: boolean
  problem: GrrProblem
}

function ActionRow({ action, onToggle, onProblemClick }: {
  action: ActionItem
  onToggle: () => void
  onProblemClick: () => void
}) {
  return (
    <div style={r.row}>
      <button onClick={onToggle} style={r.check}>
        <span style={{
          ...r.box,
          background: action.done ? '#e5000a' : 'transparent',
          borderColor: action.done ? '#e5000a' : '#333',
        }}>
          {action.done && '✓'}
        </span>
      </button>
      <div style={r.body}>
        <p style={{
          fontSize: 14, fontWeight: 500, color: action.done ? '#333' : '#c0c0c0',
          textDecoration: action.done ? 'line-through' : 'none',
          lineHeight: 1.4,
        }}>{action.text}</p>
        <button onClick={onProblemClick} style={r.from}>
          {action.problem.title.length > 35
            ? action.problem.title.slice(0, 35) + '…'
            : action.problem.title}
        </button>
      </div>
    </div>
  )
}

const r: Record<string, React.CSSProperties> = {
  row: {
    display: 'flex', alignItems: 'flex-start', gap: 12,
    padding: '12px 20px', borderBottom: '1px solid #0d0d0d',
  },
  check: { paddingTop: 2, cursor: 'pointer', flexShrink: 0 },
  box: {
    width: 20, height: 20, borderRadius: 4, border: '1.5px solid',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, color: '#fff', transition: 'all 0.15s',
  },
  body: { flex: 1, minWidth: 0 },
  from: {
    fontSize: 11, color: '#333', marginTop: 3, cursor: 'pointer',
    display: 'block', textAlign: 'left',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    maxWidth: '100%',
  },
}

const s: Record<string, React.CSSProperties> = {
  root: { flex: 1, display: 'flex', flexDirection: 'column', background: '#000' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 20px 0', flexShrink: 0,
  },
  back: { fontSize: 34, color: '#e5000a', padding: 8, cursor: 'pointer', fontWeight: 900 },
  title: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.1em' },
  list: { flex: 1, overflowY: 'auto', padding: '12px 0' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh' },
  section: {
    fontSize: 10, color: '#444', letterSpacing: '0.12em',
    textTransform: 'uppercase', padding: '12px 20px 4px',
  },
}

// Fix TypeScript issue with ActionRow
