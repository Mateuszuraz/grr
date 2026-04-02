import { useEffect, useState } from 'react'

interface Props {
  totalActive: number
  lastTitle?: string
  onCapture: () => void
  onMenu: () => void
  profile: { name: string; avatar: string; avatarType: 'photo' | 'emoji' }
}

export default function HomeScreen({ totalActive, lastTitle, onCapture, onMenu, profile }: Props) {
  const [glow, setGlow] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setGlow(true), 300)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={s.root}>
      {/* Top bar */}
      <div style={{ position: 'absolute', top: 20, left: 20, display: 'flex', alignItems: 'center', gap: 10, zIndex: 10 }}>
        {profile.avatarType === 'photo' ? (
          <img src={profile.avatar} alt="avatar" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #1a1a1a' }} />
        ) : (
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, border: '1.5px solid #1a1a1a' }}>
            {profile.avatar}
          </div>
        )}
        {profile.name && (
          <span style={{ fontSize: 12, color: '#333', fontWeight: 600, letterSpacing: '0.04em' }}>
            {profile.name}
          </span>
        )}
      </div>

      {/* Hamburger */}
      <button style={s.hamburger} onClick={onMenu} aria-label="Menu">
        <span style={s.hline} />
        <span style={{ ...s.hline, width: 20 }} />
        <span style={{ ...s.hline, width: 14 }} />
      </button>

      {/* Center */}
      <div style={s.center}>
        <div style={{ ...s.glow, opacity: glow ? 1 : 0 }} />
        <h1 style={s.logo}>Grr.</h1>
        {totalActive > 0 && (
          <p style={s.count}>
            {totalActive} aktywn{totalActive === 1 ? 'y' : totalActive < 5 ? 'e' : 'ych'}
          </p>
        )}
      </div>

      {/* CTA */}
      <div style={s.bottom}>
        {lastTitle && (
          <p style={s.last}>„{lastTitle}"</p>
        )}
        <button style={s.addBtn} onClick={onCapture}>
          <span style={s.plus}>+</span>
          <span>Nowy Grr.</span>
        </button>
      </div>

      <style>{`
        @keyframes breathe {
          0%, 100% { transform: scale(1); opacity: 0.3; }
          50% { transform: scale(1.15); opacity: 0.5; }
        }
        @keyframes flicker {
          0%, 100% { opacity: 1; }
          92% { opacity: 1; }
          93% { opacity: 0.85; }
          94% { opacity: 1; }
        }
      `}</style>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  root: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    background: '#000',
    position: 'relative',
    overflow: 'hidden',
  },
  hamburger: {
    position: 'absolute',
    top: 24,
    right: 24,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    padding: 8,
    zIndex: 10,
    cursor: 'pointer',
  },
  hline: {
    display: 'block',
    width: 32,
    height: 3,
    background: '#e5000a',
    borderRadius: 2,
    transition: 'width 0.2s',
  },
  center: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: '50%',
    background: 'radial-gradient(circle, #e5000a44 0%, transparent 70%)',
    transition: 'opacity 1.5s ease',
    animation: 'breathe 4s ease-in-out infinite',
    pointerEvents: 'none',
  },
  logo: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 'clamp(100px, 30vw, 160px)',
    color: '#e5000a',
    letterSpacing: '0.01em',
    lineHeight: 1,
    position: 'relative',
    zIndex: 1,
    animation: 'flicker 8s infinite',
    userSelect: 'none',
  },
  count: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 18,
    color: '#444',
    letterSpacing: '0.15em',
    marginTop: 8,
    position: 'relative',
    zIndex: 1,
  },
  bottom: {
    padding: '0 32px 48px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    alignItems: 'stretch',
  },
  last: {
    fontSize: 13,
    color: '#333',
    textAlign: 'center',
    fontStyle: 'italic',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  addBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '18px 32px',
    background: '#e5000a',
    color: '#c0c0c0',
    borderRadius: 4,
    fontSize: 15,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    transition: 'transform 0.1s, opacity 0.1s',
    WebkitTapHighlightColor: 'transparent',
  },
  plus: {
    fontSize: 20,
    fontWeight: 300,
    lineHeight: 1,
  },
}
