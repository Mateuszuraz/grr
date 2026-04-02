import { GRR_TAGS, GrrTag } from '../hooks/useGrrStore'

const TAG_ICONS: Record<GrrTag, string> = {
  praca: '💼',
  dom: '🏠',
  relacje: '👥',
  zdrowie: '❤️',
  finanse: '💰',
  inne: '•',
}

interface Props {
  value?: GrrTag
  onChange: (tag: GrrTag | undefined) => void
  compact?: boolean
}

export default function TagPicker({ value, onChange, compact }: Props) {
  return (
    <div style={{
      display: 'flex', gap: 6, flexWrap: 'wrap',
    }}>
      {GRR_TAGS.map(tag => {
        const active = value === tag
        return (
          <button
            key={tag}
            onClick={() => onChange(active ? undefined : tag)}
            style={{
              padding: compact ? '4px 10px' : '6px 12px',
              borderRadius: 3,
              border: `1px solid ${active ? '#e5000a' : '#1e1e1e'}`,
              background: active ? '#e5000a12' : 'transparent',
              color: active ? '#e5000a' : '#444',
              fontSize: compact ? 11 : 12,
              fontWeight: 600,
              letterSpacing: '0.05em',
              cursor: 'pointer',
              transition: 'all 0.15s',
              fontFamily: 'Space Grotesk, sans-serif',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <span style={{ fontSize: compact ? 10 : 12 }}>{TAG_ICONS[tag]}</span>
            {tag}
          </button>
        )
      })}
    </div>
  )
}
