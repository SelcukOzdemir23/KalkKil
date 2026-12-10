import notifee, {
  AlarmType,
  AndroidImportance,
  AndroidNotificationSetting,
  AuthorizationStatus,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';
import {NativeModules, Platform} from 'react-native';
import {
  MakerFamily,
  ReadinessFix,
  ReadinessItem,
  evaluateReadiness,
  makerFamily,
} from '../domain/readiness';
import {READINESS_MESSAGES} from '../i18n/tr';
import {CHANNEL_ID, SMALL_ICON, setupNotificationChannel} from './notifications';
import {getMakerConfirmed, getReadinessTestAt, setReadinessTestAt} from './storage';

/** contracts/readiness-native.md */
interface ReadinessNative {
  manufacturer?: string;
  brand?: string;
  getConstants?: () => {manufacturer: string; brand: string};
  requestBatteryExemption(): Promise<'request' | 'list' | 'appDetails'>;
  openMakerSettings(family: string): Promise<string>;
  openAppDetails(): Promise<null>;
}

const native: ReadinessNative | undefined = NativeModules.Readiness;

export const TEST_DELAY_MS = 60 * 1000;
const TEST_ID = 'readiness-test';
const TEST_NOW_ID = 'readiness-test-now';

export function deviceMaker(): MakerFamily {
  if (!native) {
    return 'other';
  }
  const constants = native.getConstants?.() ?? {
    manufacturer: native.manufacturer ?? '',
    brand: native.brand ?? '',
  };
  return makerFamily(constants.manufacturer, constants.brand);
}

function isAuthorized(status: AuthorizationStatus): boolean {
  return status === AuthorizationStatus.AUTHORIZED || status === AuthorizationStatus.PROVISIONAL;
}

export async function readReadiness(): Promise<ReadinessItem[]> {
  await setupNotificationChannel();
  const settings = await notifee.getNotificationSettings();
  const notificationsAuthorized = isAuthorized(settings.authorizationStatus);
  const [channelBlocked, batteryOptimized] = await Promise.all([
    notificationsAuthorized ? notifee.isChannelBlocked(CHANNEL_ID) : Promise.resolve(false),
    notifee.isBatteryOptimizationEnabled(),
  ]);
  return evaluateReadiness({
    notificationsAuthorized,
    // Android 13 altında izin diyaloğu yok; kapalıysa yalnızca ayarlardan açılır.
    canAskNotifications: Platform.OS === 'android' && Number(Platform.Version) >= 33,
    channelBlocked,
    exactAlarmAllowed: settings.android.alarm !== AndroidNotificationSetting.DISABLED,
    batteryOptimized,
    maker: deviceMaker(),
    makerConfirmed: getMakerConfirmed(),
  });
}

/** Düzeltmeyi açar. Sonuç, kullanıcı geri dönünce yeniden okunur (AppState). */
export async function applyFix(fix: ReadinessFix): Promise<void> {
  switch (fix) {
    case 'requestNotifications': {
      const settings = await notifee.requestPermission();
      // Android diyaloğu artık göstermiyorsa izin yine reddedilmiş döner.
      if (!isAuthorized(settings.authorizationStatus)) {
        await notifee.openNotificationSettings();
      }
      return;
    }
    case 'openNotificationSettings':
      return notifee.openNotificationSettings();
    case 'openChannelSettings':
      return notifee.openNotificationSettings(CHANNEL_ID);
    case 'openAlarmSettings':
      return notifee.openAlarmPermissionSettings();
    case 'requestBatteryExemption':
      if (native) {
        await native.requestBatteryExemption();
      } else {
        await notifee.openBatteryOptimizationSettings();
      }
      return;
    case 'openMakerSettings':
      if (native) {
        await native.openMakerSettings(deviceMaker());
      }
      return;
  }
}

function testNotification(id: string, body: string) {
  return {
    id,
    title: READINESS_MESSAGES.testNotificationTitle,
    body,
    android: {
      channelId: CHANNEL_ID,
      smallIcon: SMALL_ICON,
      importance: AndroidImportance.HIGH,
      pressAction: {id: 'default'},
    },
  };
}

export async function sendTestNow(): Promise<void> {
  await setupNotificationChannel();
  await notifee.displayNotification(
    testNotification(TEST_NOW_ID, READINESS_MESSAGES.testNotificationBody),
  );
}

/** Vakit hatırlatmalarıyla aynı yol: AlarmManager, tam zamanlı, uykuda da (research Decision 6). */
export async function scheduleTest(now: number = Date.now()): Promise<number> {
  await setupNotificationChannel();
  const at = now + TEST_DELAY_MS;
  await notifee.createTriggerNotification(
    testNotification(TEST_ID, READINESS_MESSAGES.testScheduledBody),
    {
      type: TriggerType.TIMESTAMP,
      timestamp: at,
      alarmManager: {type: AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE},
    } as TimestampTrigger,
  );
  setReadinessTestAt(at);
  return at;
}

/** Bekleyen testin zamanı. Geçmişse kaydı siler ama zamanı bir kez daha döndürür. */
export function pendingTest(now: number = Date.now()): {at: number; passed: boolean} | null {
  const at = getReadinessTestAt();
  if (at === undefined) {
    return null;
  }
  const passed = now >= at;
  if (passed) {
    setReadinessTestAt(undefined);
  }
  return {at, passed};
}
