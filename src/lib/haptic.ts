import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

const isNative = () => !!(window as any).Capacitor?.isNativePlatform?.()

const webVibe = (pattern: number | number[]) => {
  if ('vibrate' in navigator) navigator.vibrate(pattern)
}

export const haptic = {
  grr: async () => {
    if (isNative()) {
      await Haptics.impact({ style: ImpactStyle.Heavy })
      await Haptics.impact({ style: ImpactStyle.Heavy })
      await Haptics.impact({ style: ImpactStyle.Medium })
    } else {
      webVibe([80, 30, 80, 30, 80, 30, 220])
    }
  },
  save: async () => {
    if (isNative()) {
      await Haptics.impact({ style: ImpactStyle.Light })
    } else {
      webVibe([40, 20, 80])
    }
  },
  done: async () => {
    if (isNative()) {
      await Haptics.notification({ type: NotificationType.Success })
    } else {
      webVibe([20, 10, 20, 10, 60])
    }
  },
  tap: async () => {
    if (isNative()) {
      await Haptics.impact({ style: ImpactStyle.Light })
    } else {
      webVibe(15)
    }
  },
  error: async () => {
    if (isNative()) {
      await Haptics.notification({ type: NotificationType.Error })
    } else {
      webVibe([100, 50, 100, 50, 100])
    }
  },
}
