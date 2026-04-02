import { useEffect } from 'react'

export type MenuRoute = 'home' | 'capture' | 'problems' | 'actions' | 'patterns' | 'weekly' | 'profile' | 'tutorial'

interface Props {
  open: boolean
  onClose: () => void
  onNavigate: (r: MenuRoute) => void
  stats: { active: number; closed: number; pendingActions: number }
  profile: { name: string; avatar: string; avatarType: 'photo' | 'emoji' }
}

const items: { route: MenuRoute; label: string; sub?: string }[] = [
  { route: 'capture', label: 'Nowy Grr.', sub: 'złap problem' },
  { route: 'problems', label: 'Moje Grry', sub: 'lista problemów' },
  { route: 'actions', label: 'Akcje', sub: 'co masz do zrobienia' },
  { route: 'patterns', label: 'Wzorce', sub: 'kiedy cię wkurza' },
  { route: 'weekly', label: 'Weekly Review', sub: 'AI podsumowanie tygodnia' },
  { route: 'profile', label: 'Profil', sub: 'ustawienia i klucz API' },
  { route: 'tutorial' as MenuRoute, label: 'Samouczek', sub: 'przypomnij jak działa Grr.' },
]

export default function MenuOverlay({ open, onClose, onNavigate, stats, profile }: Props) {
  useEffect(() => {
    if (open) {
      const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
      window.addEventListener('keydown', h)
      return () => window.removeEventListener('keydown', h)
    }
  }, [open, onClose])

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: '#000000cc',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.3s',
          zIndex: 99,
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Panel */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '75vw', maxWidth: 320,
        background: '#0d0d0d',
        borderLeft: '1px solid #1a1a1a',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        padding: '60px 0 40px',
      }}>
        {/* Close */}
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: 24, right: 20, color: '#444', fontSize: 24, padding: 8 }}
        >
          ×
        </button>

        {/* Profile */}
        <div style={{ padding: '0 32px 32px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {profile.avatarType === 'photo' ? (
              <img src={profile.avatar} alt="avatar" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #1a1a1a' }} />
            ) : (
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                background: '#0d0d0d', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 26,
                border: '1.5px solid #1a1a1a',
              }}>{profile.avatar}</div>
            )}
            <div style={{
              position: 'absolute', inset: -2, borderRadius: '50%',
              border: '1.5px solid #e5000a44', pointerEvents: 'none',
            }} />
          </div>
          <div>
            <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: '#e5000a', lineHeight: 1 }}>
              {profile.name || 'Grr.'}
            </p>
            <p style={{ fontSize: 10, color: '#333', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 3 }}>
              {stats.active} aktywnych · {stats.closed} zamkn.
            </p>
          </div>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {items.map((item, i) => (
            <button
              key={item.route}
              onClick={() => { onNavigate(item.route); onClose() }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '20px 32px',
                borderTop: i === 0 ? '1px solid #1a1a1a' : 'none',
                borderBottom: '1px solid #1a1a1a',
                cursor: 'pointer',
                transition: 'background 0.15s',
                background: 'transparent',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#1a1a1a')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <span style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 28,
                color: item.route === 'capture' ? '#e5000a' : '#c0c0c0',
                letterSpacing: '0.05em',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                {item.label}
                {item.route === 'actions' && stats.pendingActions > 0 && (
                  <span style={{
                    background: '#e5000a', color: '#fff',
                    borderRadius: '50%', width: 20, height: 20,
                    fontSize: 11, fontFamily: 'Space Grotesk, sans-serif',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700,
                  }}>{stats.pendingActions}</span>
                )}
              </span>
              <span style={{ fontSize: 11, color: '#444', letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 2 }}>
                {item.sub}
              </span>
            </button>
          ))}
        </nav>

        <p style={{ padding: '0 32px', fontSize: 10, color: '#222', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          PDCA IN REAL LIFE
        </p>
      </div>
    </>
  )
}
