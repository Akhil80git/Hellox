import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { ThemeMode } from '../types';

export const NATIVE_MSG_CHANNEL_ID = 'blinkqr_messages';
export const NATIVE_CALL_CHANNEL_ID = 'blinkqr_calls';

let channelsReady = false;

export function isNativeAndroidApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function ensureNativeNotificationChannels(): Promise<void> {
  if (!isNativeAndroidApp() || channelsReady) return;
  try {
    await LocalNotifications.createChannel({
      id: NATIVE_MSG_CHANNEL_ID,
      name: 'Messages',
      description: 'New chat messages and photos',
      importance: 4,
      visibility: 1,
      vibration: true,
    });
    await LocalNotifications.createChannel({
      id: NATIVE_CALL_CHANNEL_ID,
      name: 'Calls',
      description: 'Incoming audio and video calls',
      importance: 5,
      visibility: 1,
      vibration: true,
    });
    channelsReady = true;
  } catch {
    // Ignore channel errors on unsupported Android versions
  }
}

export async function syncNativeStatusBar(theme: ThemeMode): Promise<void> {
  if (!isNativeAndroidApp()) return;
  try {
    const isDark = theme === 'dark';
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: isDark ? '#07070A' : '#F7F8FA' });
    await StatusBar.setOverlaysWebView({ overlay: false });
  } catch {
    // Ignore status bar errors in non-supported environments
  }
}

export async function hideNativeSplash(): Promise<void> {
  if (!isNativeAndroidApp()) return;
  try {
    await SplashScreen.hide({ fadeOutDuration: 200 });
  } catch {
    // Ignore splash screen hide errors
  }
}

export function registerNativeAppLifecycle(handlers: {
  onBackButton: () => boolean;
  onResume: () => void;
  onOpenChat: (peerId: string) => void;
  onCallAction?: (detail: {
    action: 'answer' | 'decline' | 'open';
    peerId: string;
    callId?: string;
    callMode?: 'audio' | 'video';
    callerName?: string;
  }) => void;
}): () => void {
  if (!isNativeAndroidApp()) return () => {};

  let disposed = false;
  const removers: Array<() => void> = [];

  void ensureNativeNotificationChannels();
  void hideNativeSplash();

  void CapApp.addListener('backButton', () => {
    const handled = handlers.onBackButton();
    if (!handled) {
      // Minimize app to background instead of killing sockets so calls/chats stay alive.
      void CapApp.minimizeApp().catch(() => {
        void CapApp.exitApp();
      });
    }
  }).then((sub) => {
    if (disposed) void sub.remove();
    else removers.push(() => void sub.remove());
  });

  void CapApp.addListener('appStateChange', ({ isActive }) => {
    if (isActive) {
      handlers.onResume();
    }
  }).then((sub) => {
    if (disposed) void sub.remove();
    else removers.push(() => void sub.remove());
  });

  void LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
    const extra = (event.notification?.extra ?? {}) as Record<string, unknown>;
    const peerId = typeof extra.peerId === 'string' ? extra.peerId : '';
    const kind = extra.kind === 'call' ? 'call' : 'chat';
    if (kind === 'call' && peerId && handlers.onCallAction) {
      handlers.onCallAction({
        action:
          event.actionId === 'answer'
            ? 'answer'
            : event.actionId === 'decline'
              ? 'decline'
              : 'open',
        peerId,
        callId: typeof extra.callId === 'string' ? extra.callId : undefined,
        callMode: extra.callMode === 'video' ? 'video' : 'audio',
        callerName: typeof extra.callerName === 'string' ? extra.callerName : undefined,
      });
      return;
    }
    if (peerId) {
      handlers.onOpenChat(peerId);
    }
  }).then((sub) => {
    if (disposed) void sub.remove();
    else removers.push(() => void sub.remove());
  });

  return () => {
    disposed = true;
    for (const remove of removers) remove();
  };
}

export async function requestNativeNotificationPermission(): Promise<'granted' | 'denied'> {
  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return 'granted';
    const requested = await LocalNotifications.requestPermissions();
    return requested.display === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

export async function checkNativeNotificationPermission(): Promise<'granted' | 'denied' | 'default'> {
  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return 'granted';
    if (current.display === 'denied') return 'denied';
    return 'default';
  } catch {
    return 'default';
  }
}

export async function showNativeLocalNotification(params: {
  id: number;
  title: string;
  body: string;
  channelId: string;
  extra?: Record<string, unknown>;
  ongoing?: boolean;
}): Promise<void> {
  if (!isNativeAndroidApp()) return;
  try {
    await ensureNativeNotificationChannels();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: Math.abs(params.id) % 2_000_000_000 || 1,
          title: params.title,
          body: params.body,
          channelId: params.channelId,
          extra: params.extra,
          ongoing: Boolean(params.ongoing),
          autoCancel: !params.ongoing,
          smallIcon: 'ic_stat_blinkqr',
        },
      ],
    });
  } catch {
    // Ignore local notification scheduling errors
  }
}

export async function cancelNativeLocalNotification(id: number): Promise<void> {
  if (!isNativeAndroidApp()) return;
  try {
    const safeId = Math.abs(id) % 2_000_000_000 || 1;
    await LocalNotifications.cancel({ notifications: [{ id: safeId }] });
  } catch {
    // Ignore cancel errors
  }
}
