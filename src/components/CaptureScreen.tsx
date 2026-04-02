import { useState, useEffect, useRef } from 'react'
import { VoiceStatus } from '../hooks/useVoiceCapture'
import VoiceVisualizer from './VoiceVisualizer'
import { haptic } from '../lib/haptic'

interface Props {
  voiceStatus: VoiceStatus
  onVoiceStart: () => void
  onVoiceStop: () => void
  onSubmit: (text: string) => void
  onBack: () => void
}

export default function CaptureScreen({ voiceStatus, onVoiceStart, onVoiceStop, onSubmit, onBack }: Props) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<'voice' | 'type'>('voice')
  const textRef = useRef<HTMLTextAreaElement>(null)
  const pressing = useRef(false)

  useEffect(() => {
    if (mode === 'type') setTimeout(() => textRef.current?.focus(), 100)
  }, [mode])

  const handleSubmit = () => {
    if (text.trim()) { onSubmit(text.trim()); setText('') }
  }

  const isListening = voiceStatus === 'listening'
  const isProcessing = voiceStatus === 'processing'

  return (
    <div style={s.root}>
      {/* Header */}
      <div style={s.header}>
        <button onClick={onBack} style={s.back}>←</button>
        <p style={s.headerTitle}>Co cię wkurzyło?</p>
        <div style={{ width: 40 }} />
      </div>

      <div style={s.body}>
        {mode === 'voice' ? (
          <div style={s.voiceArea}>
            <p style={s.voiceHint}>
              {isListening ? 'słucham...' : isProcessing ? '...' : 'przytrzymaj i mów'}
            </p>

            {/* Big voice button */}
            <button
              style={{
                ...s.voiceBtn,
                background: '#e5000a',
                boxShadow: isListening
                  ? '0 0 0 12px #e5000a22, 0 0 0 28px #e5000a0a'
                  : '0 0 0 0 transparent',
                transform: isListening ? 'scale(0.93)' : 'scale(1)',
              }}
              onMouseDown={() => { pressing.current = true; haptic.grr(); onVoiceStart() }}
              onTouchStart={e => { e.preventDefault(); pressing.current = true; haptic.grr(); onVoiceStart() }}
              onMouseUp={() => { if (pressing.current) { pressing.current = false; onVoiceStop() } }}
              onTouchEnd={() => { if (pressing.current) { pressing.current = false; onVoiceStop() } }}
            >
              <span style={s.mic}>{isListening ? '◉' : '◎'}</span>
              {isListening && <div style={s.ring1} />}
              {isListening && <div style={s.ring2} />}
            </button>

            <VoiceVisualizer active={isListening} />

            <button onClick={() => setMode('type')} style={s.switchBtn}>
              wolę pisać →
            </button>
          </div>
        ) : (
          <div style={s.typeArea}>
            <textarea
              ref={textRef}
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Napisz co się stało..."
              style={s.textarea}
              rows={5}
              onKeyDown={e => e.key === 'Enter' && e.metaKey && handleSubmit()}
            />
            <button
              onClick={handleSubmit}
              disabled={!text.trim()}
              style={{ ...s.submitBtn, opacity: text.trim() ? 1 : 0.3 }}
            >
              Zapisz Grr.
            </button>
            <button onClick={() => setMode('voice')} style={s.switchBtn}>
              ← wolę mówić
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes ring {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.6); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  root: {
    flex: 1, display: 'flex', flexDirection: 'column', background: '#000',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 20px 0',
  },
  back: {
    fontSize: 34, color: '#e5000a', padding: 8, cursor: 'pointer', fontWeight: 900,
    fontFamily: 'Space Grotesk, sans-serif',
  },
  headerTitle: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 22, letterSpacing: '0.1em', color: '#c0c0c0',
  },
  body: {
    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: '20px 32px 60px',
  },
  voiceArea: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32,
  },
  voiceHint: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 20, letterSpacing: '0.15em', color: '#444',
    textTransform: 'uppercase',
  },
  voiceBtn: {
    width: 180, height: 180, borderRadius: '50%',
    border: 'none',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', position: 'relative',
    transition: 'transform 0.12s ease, box-shadow 0.2s ease',
    userSelect: 'none',
  },
  mic: {
    fontSize: 48, color: '#fff', position: 'relative', zIndex: 1,
  },
  ring1: {
    position: 'absolute', inset: -14,
    borderRadius: '50%', border: '1px solid #00000088',
    animation: 'ring 1.4s ease-out infinite',
  },
  ring2: {
    position: 'absolute', inset: -14,
    borderRadius: '50%', border: '1px solid #00000055',
    animation: 'ring 1.4s ease-out infinite 0.7s',
  },
  typeArea: {
    width: '100%', display: 'flex', flexDirection: 'column', gap: 16,
  },
  textarea: {
    width: '100%', background: '#0d0d0d', border: '1px solid #222',
    borderRadius: 4, color: '#c0c0c0', fontSize: 16, padding: 16,
    resize: 'none', lineHeight: 1.6,
    fontFamily: 'Space Grotesk, sans-serif',
    outline: 'none',
  },
  submitBtn: {
    padding: '16px 24px', background: '#e5000a', color: '#fff',
    borderRadius: 4, fontSize: 14, fontWeight: 700,
    letterSpacing: '0.1em', textTransform: 'uppercase',
    cursor: 'pointer', transition: 'opacity 0.15s',
  },
  switchBtn: {
    fontSize: 12, color: '#333', letterSpacing: '0.05em',
    cursor: 'pointer', padding: '4px 0',
  },
}
