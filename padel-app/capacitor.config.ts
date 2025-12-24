import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.padel.app',
  appName: 'PadelMatch',
  webDir: 'dist/padel-app/browser',
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    scheme: 'PadelMatch'
  },
  server: {
    // Permet les connexions HTTP locales pour le dev
    cleartext: true,
    allowNavigation: ['*']
  },
  plugins: {
    Geolocation: {
      requestPermission: true
    }
  }
};

export default config;
