import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'kz.local.marketplace',
  appName: 'Local Market',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // http-бэкенд в локальной сети при разработке (для продакшна используйте https)
    cleartext: true,
  },
  android: { allowMixedContent: true },
};

export default config;
