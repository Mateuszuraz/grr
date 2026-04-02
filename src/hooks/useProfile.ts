import { useState, useCallback } from 'react'

export interface Profile {
  name: string
  avatar: string   // base64 zdjęcie lub emoji
  avatarType: 'photo' | 'emoji'
  geminiKey: string
  notificationsEnabled: boolean
  reminderHour: number
}

const DEFAULT: Profile = {
  name: '',
  avatar: '/default-avatar.png',
  avatarType: 'photo',
  geminiKey: '',
  notificationsEnabled: false,
  reminderHour: 20,
}

const KEY = 'grr_profile'

function load(): Profile {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { ...DEFAULT, ...saved }
  } catch { return DEFAULT }
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(load)

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setProfile(prev => {
      const next = { ...prev, ...patch }
      localStorage.setItem(KEY, JSON.stringify(next))
      // Sync gemini key to existing storage
      if (patch.geminiKey !== undefined) {
        if (patch.geminiKey) localStorage.setItem('grr_gemini_key', patch.geminiKey)
        else localStorage.removeItem('grr_gemini_key')
      }
      return next
    })
  }, [])

  return { profile, updateProfile }
}
