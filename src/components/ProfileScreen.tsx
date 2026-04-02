import { useRef, useState } from 'react'
import { Profile } from '../hooks/useProfile'
import { requestNotificationPermission } from '../lib/notifications'
import { haptic } from '../lib/haptic'

const EMOJIS = ['😤', '🤬', '😠', '😡', '💢', '🔥', '⚡', '💀', '🐉', '🦁', '🐺', '👊']

interface Props {
  profile: Profile
  onUpdate: (patch: Partial<Profile>) => void
  onBack: () => void
}

export default function ProfileScreen({ profile, onUpdate, onBack }: Props) {
  const [emojiPicker, setEmojiPicker] = useState(false)
  const [saved, setSaved] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      onUpdate({ avatar: reader.result as string, avatarType: 'photo' })
    }
    reader.readAsDataURL(file)
  }

  const handleSave = () => {
    haptic.save()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const toggleNotifications = async () => {
    if (!profile.notificationsEnabled) {
      const granted = await requestNotificationPermission()
      if (granted) onUpdate({ notificationsEnabled: true })
    } else {
      onUpdate({ notificationsEnabled: false })
    }
  }

  return (
    <div style={s.root}>
      <div style={s.header}>
        <button onClick={onBack} style={s.back}>←</button>
        <p style={s.title}>Profil</p>
        <button onClick={handleSave} style={{ ...s.saveBtn, color: saved ? '#4caf50' : '#e5000a' }}>
          {saved ? 'Zapisano ✓' : 'Zapisz'}
        </button>
      </div>

      <div style={s.scroll}>

        {/* Avatar */}
        <div style={s.avatarSection}>
          <div style={s.avatarWrap}>
            {profile.avatarType === 'photo' ? (
              <img src={profile.avatar} alt="avatar" style={s.avatarImg} />
            ) : (
              <div style={s.avatarEmoji}>{profile.avatar}</div>
            )}
            <div style={s.avatarBorder} />
          </div>

          <div style={s.avatarActions}>
            <button onClick={() => fileRef.current?.click()} style={s.avatarBtn}>
              📷 Zdjęcie
            </button>
            <button onClick={() => setEmojiPicker(!emojiPicker)} style={s.avatarBtn}>
              😤 Emoji
            </button>
            {profile.avatarType === 'photo' && (
              <button onClick={() => onUpdate({ avatar: '/default-avatar.png', avatarType: 'photo' })} style={{ ...s.avatarBtn, color: '#333' }}>
                resetuj
              </button>
            )}
          </div>

          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />

          {emojiPicker && (
            <div style={s.emojiGrid}>
              {EMOJIS.map(e => (
                <button key={e} onClick={() => { onUpdate({ avatar: e, avatarType: 'emoji' }); setEmojiPicker(false) }} style={s.emojiBtn}>
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        <Divider />

        {/* Imię */}
        <Field label="IMIĘ">
          <input
            value={profile.name}
            onChange={e => onUpdate({ name: e.target.value })}
            placeholder="Jak mam się do ciebie zwracać?"
            style={s.input}
          />
        </Field>

        <Divider />

        {/* API */}
        <Field label="GEMINI API KEY">
          <input
            value={profile.geminiKey}
            onChange={e => onUpdate({ geminiKey: e.target.value })}
            placeholder="AIza..."
            type="password"
            style={s.input}
            autoComplete="off"
          />
          <p style={s.hint}>
            Potrzebny do AI dekonstrukcji i Weekly Review.{' '}
            <span style={{ color: '#e5000a' }}>aistudio.google.com</span>
          </p>
        </Field>

        <Divider />

        {/* Powiadomienia */}
        <Field label="POWIADOMIENIA">
          <div style={s.row}>
            <p style={s.rowLabel}>Codzienne przypomnienie</p>
            <button onClick={toggleNotifications} style={{
              ...s.toggle,
              background: profile.notificationsEnabled ? '#e5000a' : '#1a1a1a',
            }}>
              <div style={{
                ...s.toggleKnob,
                transform: profile.notificationsEnabled ? 'translateX(20px)' : 'translateX(2px)',
              }} />
            </button>
          </div>
          {profile.notificationsEnabled && (
            <div style={s.row}>
              <p style={s.rowLabel}>Godzina</p>
              <select
                value={profile.reminderHour}
                onChange={e => onUpdate({ reminderHour: Number(e.target.value) })}
                style={s.select}
              >
                {[7, 8, 9, 12, 17, 18, 19, 20, 21, 22].map(h => (
                  <option key={h} value={h}>{h}:00</option>
                ))}
              </select>
            </div>
          )}
        </Field>

        <Divider />

        {/* Danger zone */}
        <Field label="STREFA ZAGROŻENIA">
          <button
            onClick={() => {
              if (confirm('Usuń wszystkie Grry? Tej operacji nie można cofnąć.')) {
                localStorage.removeItem('grr_v2')
                window.location.reload()
              }
            }}
            style={s.dangerBtn}
          >
            Usuń wszystkie dane
          </button>
        </Field>

      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <p style={{ fontSize: 10, color: '#333', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 12 }}>
        {label}
      </p>
      {children}
    </div>
  )
}

function Divider() {
  return <div style={{ height: 1, background: '#0d0d0d', margin: '24px 0' }} />
}

const s: Record<string, React.CSSProperties> = {
  root: { flex: 1, display: 'flex', flexDirection: 'column', background: '#000' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 20px 0', flexShrink: 0,
  },
  back: { fontSize: 34, color: '#e5000a', padding: 8, cursor: 'pointer', fontWeight: 900 },
  title: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: '0.1em', color: '#c0c0c0' },
  saveBtn: { fontSize: 13, fontWeight: 700, letterSpacing: '0.06em', cursor: 'pointer', padding: 8, transition: 'color 0.3s' },
  scroll: { flex: 1, overflowY: 'auto', padding: '24px 24px 80px' },

  avatarSection: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, marginBottom: 8 },
  avatarWrap: { position: 'relative', width: 100, height: 100 },
  avatarImg: { width: 100, height: 100, borderRadius: '50%', objectFit: 'cover' },
  avatarEmoji: {
    width: 100, height: 100, borderRadius: '50%',
    background: '#0d0d0d', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: 48,
    border: '2px solid #1a1a1a',
  },
  avatarBorder: {
    position: 'absolute', inset: -3, borderRadius: '50%',
    border: '2px solid #e5000a22', pointerEvents: 'none',
  },
  avatarActions: { display: 'flex', gap: 8 },
  avatarBtn: {
    padding: '6px 12px', border: '1px solid #1e1e1e', borderRadius: 3,
    color: '#555', fontSize: 12, cursor: 'pointer', background: 'transparent',
    fontFamily: 'Space Grotesk, sans-serif', transition: 'border-color 0.15s, color 0.15s',
  },
  emojiGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)',
    gap: 8, background: '#0d0d0d', padding: 12, borderRadius: 8,
    border: '1px solid #1a1a1a',
  },
  emojiBtn: {
    fontSize: 24, cursor: 'pointer', padding: 4, borderRadius: 4,
    background: 'transparent', transition: 'background 0.15s',
    textAlign: 'center',
  },

  input: {
    width: '100%', background: 'transparent', border: 'none',
    borderBottom: '1px solid #1e1e1e', color: '#c0c0c0',
    fontSize: 15, padding: '8px 0', outline: 'none',
    fontFamily: 'Space Grotesk, sans-serif',
  },
  hint: { fontSize: 11, color: '#333', marginTop: 8, lineHeight: 1.5 },

  row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  rowLabel: { fontSize: 13, color: '#555' },
  toggle: {
    width: 44, height: 24, borderRadius: 12, position: 'relative',
    cursor: 'pointer', transition: 'background 0.2s', border: 'none', flexShrink: 0,
  },
  toggleKnob: {
    position: 'absolute', top: 2, width: 20, height: 20, borderRadius: '50%',
    background: '#fff', transition: 'transform 0.2s',
  },
  select: {
    background: '#0d0d0d', border: '1px solid #1e1e1e', color: '#c0c0c0',
    borderRadius: 3, padding: '4px 8px', fontSize: 13,
    fontFamily: 'Space Grotesk, sans-serif', cursor: 'pointer',
    outline: 'none',
  },

  dangerBtn: {
    padding: '12px 16px', border: '1px solid #2a1a1a', borderRadius: 3,
    color: '#5a2020', fontSize: 12, fontWeight: 600, letterSpacing: '0.06em',
    cursor: 'pointer', background: 'transparent', width: '100%',
    fontFamily: 'Space Grotesk, sans-serif', transition: 'border-color 0.2s, color 0.2s',
  },
}
