import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'app.grr.pdca',
  appName: 'Grr.',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: '#000000',
    },
    StatusBar: {
      style: 'Dark',
      backgroundColor: '#000000',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_grr',
      iconColor: '#e5000a',
      sound: 'default',
    },
  },
}

export default config
