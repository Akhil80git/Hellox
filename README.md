# BlinkQR — Android APK App

Instant peer-to-peer WebRTC & GunDB chat converted from PWA to a native **Capacitor Android APK** with:

- **Zero `.env` / Zero Secrets Needed**: Built-in native Android LocalNotifications + P2P GunDB/WebRTC messaging work straight out of the box.
- **Smooth Native Performance**: Hardware-accelerated WebView, dark splash screen (no white flash), theme-synced status bar, and native Android Back button handling.
- **Strong Background Support**: Dedicated `KeepAliveService` foreground service (`specialUse`), partial WakeLock, background WebView timer keep-alive, and battery-optimization exemption prompt.
- **Auto APK Build on GitHub Push**: Pushing to `main` or `master` automatically triggers `.github/workflows/build-apk.yml` and produces an installable `BlinkQR.apk` under both **Actions → Artifacts (`BlinkQR-APK`)** and **Releases (`latest-apk`)**.

## How to Get Your APK (Automatic)

1. Push this repository to GitHub (`main` or `master` branch).
2. Open the **Actions** tab on GitHub — the **Build Android APK** workflow starts automatically.
3. Once it finishes (~2 minutes), download **`BlinkQR.apk`** from the workflow **Artifacts** or from the **`latest-apk` Release** page.
4. Install `BlinkQR.apk` on your Android phone (allow "Install unknown apps" if prompted).

## Local Development

```bash
npm install
npm run dev
```

## Sync Web Build to Android Project

```bash
npm run cap:sync
```

If you have Android Studio installed locally, run `npm run cap:open` to open the `android/` project directly.
