import { useCallback, useEffect, useState } from 'react';

export function detectStandaloneMode(): boolean {
  // Always run in full standalone mode (native APK & direct web preview) without PWA install walls.
  return true;
}

export function usePWAInstall() {
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
  }, []);

  const install = useCallback(async () => false, []);

  return {
    isInstallable: false,
    isInstalled: true,
    isIOS,
    install,
  };
}
