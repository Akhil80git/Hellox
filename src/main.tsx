import './initGunEnv';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyAppearanceToDocument, loadAppearanceSettings } from './utils/themeSettings';

applyAppearanceToDocument(loadAppearanceSettings());

function lockPortraitOrientation() {
  try {
    const orientation = window.screen?.orientation as
      | (ScreenOrientation & { lock?: (mode: string) => Promise<void> })
      | undefined;
    if (orientation && typeof orientation.lock === 'function') {
      void orientation.lock('portrait').catch(() => {});
    }
  } catch {
    // Ignore unsupported orientation lock in desktop/iOS browsers
  }
}

lockPortraitOrientation();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    lockPortraitOrientation();
  }
});

// Clean up any legacy PWA service workers so the app runs purely without SW caching overhead.
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      for (const reg of registrations) {
        void reg.unregister();
      }
    })
    .catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
