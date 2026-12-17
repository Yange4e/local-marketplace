import { Capacitor } from '@capacitor/core';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { I18nProvider } from './i18n';
import { AuthProvider } from './lib/auth';
import { GeoProvider } from './lib/location';
import { UploadProvider } from './lib/uploads';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <I18nProvider>
      <AuthProvider>
        <GeoProvider>
          <UploadProvider>
            <HashRouter><App /></HashRouter>
          </UploadProvider>
        </GeoProvider>
      </AuthProvider>
    </I18nProvider>
  </React.StrictMode>,
);

// PWA: service worker только в браузере (в Capacitor-приложении ресурсы и так локальные)
if ('serviceWorker' in navigator && import.meta.env.PROD && !Capacitor.isNativePlatform()) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => undefined); });
}
