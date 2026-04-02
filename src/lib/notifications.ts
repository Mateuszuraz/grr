import { LocalNotifications } from '@capacitor/local-notifications'

const isNative = () => !!(window as any).Capacitor?.isNativePlatform?.()

export async function requestNotificationPermission(): Promise<boolean> {
  if (isNative()) {
    const { display } = await LocalNotifications.requestPermissions()
    return display === 'granted'
  }
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  return (await Notification.requestPermission()) === 'granted'
}

export async function scheduleReminder(activeCount: number, hour = 20) {
  if (activeCount === 0) return

  if (isNative()) {
    await LocalNotifications.cancel({ notifications: [{ id: 1001 }] }).catch(() => {})

    const now = new Date()
    const target = new Date()
    target.setHours(hour, 0, 0, 0)
    if (target <= now) target.setDate(target.getDate() + 1)

    await LocalNotifications.schedule({
      notifications: [{
        id: 1001,
        title: 'Grr.',
        body: `Masz ${activeCount} otwart${activeCount === 1 ? 'y' : 'ych'} problem${activeCount === 1 ? '' : 'ów'}. Czas działać.`,
        schedule: { at: target, repeats: true, every: 'day' },
        smallIcon: 'ic_stat_grr',
        iconColor: '#e5000a',
      }],
    })
    return
  }

  // Web fallback
  if (Notification.permission !== 'granted') return
  const now = new Date()
  const target = new Date()
  target.setHours(hour, 0, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)
  const delay = target.getTime() - now.getTime()
  const existing = localStorage.getItem('grr_notif_timer')
  if (existing) clearTimeout(Number(existing))
  const id = window.setTimeout(() => {
    new Notification('Grr.', {
      body: `Masz ${activeCount} otwartych problemów.`,
      icon: '/icon.svg',
    })
    localStorage.removeItem('grr_notif_timer')
  }, delay)
  localStorage.setItem('grr_notif_timer', String(id))
}
