/**
 * Hatırlatma hazırlığı (spec 004, data-model.md).
 *
 * Cihazdan okunan ham durumları kontrol listesine çevirir. Saf: React ve yerel
 * modül import etmez. Metinler burada tutulmaz; `READINESS_MESSAGES` id'ye göre verir.
 */

export type MakerFamily =
  | 'xiaomi'
  | 'samsung'
  | 'huawei'
  | 'oppo'
  | 'vivo'
  | 'oneplus'
  | 'other';

export type ReadinessId = 'notifications' | 'channel' | 'exactAlarm' | 'battery' | 'maker';

export type ReadinessState = 'ready' | 'notReady' | 'check' | 'notApplicable';

export type ReadinessFix =
  | 'requestNotifications'
  | 'openNotificationSettings'
  | 'openChannelSettings'
  | 'openAlarmSettings'
  | 'requestBatteryExemption'
  | 'openMakerSettings';

export interface ReadinessItem {
  id: ReadinessId;
  state: ReadinessState;
  /** `ready` ve `notApplicable` için null. */
  fix: ReadinessFix | null;
}

export interface ReadinessInput {
  notificationsAuthorized: boolean;
  /** Android diyaloğu artık göstermiyorsa false. */
  canAskNotifications: boolean;
  channelBlocked: boolean;
  /** Ayarı olmayan API'lerde true. */
  exactAlarmAllowed: boolean;
  /** true: KalkKıl hâlâ pil optimizasyonunda (hazır değil). */
  batteryOptimized: boolean;
  maker: MakerFamily;
  makerConfirmed: boolean;
}

export type ReadinessSummary =
  | {kind: 'ready'}
  | {kind: 'check'}
  | {kind: 'notReady'; count: number};

const ALIASES: Record<string, MakerFamily> = {
  xiaomi: 'xiaomi',
  redmi: 'xiaomi',
  poco: 'xiaomi',
  samsung: 'samsung',
  huawei: 'huawei',
  honor: 'huawei',
  oppo: 'oppo',
  realme: 'oppo',
  oplus: 'oppo',
  vivo: 'vivo',
  iqoo: 'vivo',
  oneplus: 'oneplus',
};

/** `Build.MANUFACTURER` ve `Build.BRAND`'den üretici ailesi. */
export function makerFamily(manufacturer: string, brand: string): MakerFamily {
  for (const raw of [manufacturer, brand]) {
    const family = ALIASES[raw.trim().toLowerCase()];
    if (family) {
      return family;
    }
  }
  return 'other';
}

function item(id: ReadinessId, ready: boolean, fix: ReadinessFix): ReadinessItem {
  return ready ? {id, state: 'ready', fix: null} : {id, state: 'notReady', fix};
}

export function evaluateReadiness(input: ReadinessInput): ReadinessItem[] {
  const notifications: ReadinessItem = input.notificationsAuthorized
    ? {id: 'notifications', state: 'ready', fix: null}
    : {
        id: 'notifications',
        state: 'notReady',
        fix: input.canAskNotifications ? 'requestNotifications' : 'openNotificationSettings',
      };

  const channel: ReadinessItem =
    notifications.state === 'ready'
      ? item('channel', !input.channelBlocked, 'openChannelSettings')
      : {id: 'channel', state: 'notApplicable', fix: null};

  let maker: ReadinessItem;
  if (input.maker === 'other') {
    maker = {id: 'maker', state: 'notApplicable', fix: null};
  } else if (input.makerConfirmed) {
    maker = {id: 'maker', state: 'ready', fix: null};
  } else {
    maker = {id: 'maker', state: 'check', fix: 'openMakerSettings'};
  }

  return [
    notifications,
    channel,
    item('exactAlarm', input.exactAlarmAllowed, 'openAlarmSettings'),
    item('battery', !input.batteryOptimized, 'requestBatteryExemption'),
    maker,
  ];
}

export function readinessSummary(items: ReadinessItem[]): ReadinessSummary {
  const count = items.filter(i => i.state === 'notReady').length;
  if (count > 0) {
    return {kind: 'notReady', count};
  }
  return items.some(i => i.state === 'check') ? {kind: 'check'} : {kind: 'ready'};
}

export const NOTICE_SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

/** Ana ekrandaki not: bildirimler açık, bir madde hazır değil, 7 gün içinde kapatılmamış. */
export function shouldShowHomeNotice(
  items: ReadinessItem[],
  notificationsEnabled: boolean,
  dismissedAt: number | undefined,
  now: number,
): boolean {
  if (!notificationsEnabled || !items.some(i => i.state === 'notReady')) {
    return false;
  }
  return dismissedAt === undefined || now - dismissedAt >= NOTICE_SNOOZE_MS;
}
