import {describe, expect, it} from '@jest/globals';

import {
  MakerFamily,
  NOTICE_SNOOZE_MS,
  ReadinessInput,
  evaluateReadiness,
  makerFamily,
  readinessSummary,
  shouldShowHomeNotice,
} from '../../src/domain/readiness';

const READY: ReadinessInput = {
  notificationsAuthorized: true,
  canAskNotifications: true,
  channelBlocked: false,
  exactAlarmAllowed: true,
  batteryOptimized: false,
  maker: 'other',
  makerConfirmed: false,
};

function byId(input: Partial<ReadinessInput>) {
  return Object.fromEntries(
    evaluateReadiness({...READY, ...input}).map(i => [i.id, i]),
  );
}

const MAKERS: Array<[string, string, MakerFamily]> = [
  ['Xiaomi', 'Redmi', 'xiaomi'],
  ['Xiaomi', 'POCO', 'xiaomi'],
  ['unknown', 'redmi', 'xiaomi'],
  ['samsung', 'samsung', 'samsung'],
  ['HUAWEI', 'HONOR', 'huawei'],
  ['HONOR', 'HONOR', 'huawei'],
  ['OPPO', 'OPPO', 'oppo'],
  ['realme', 'realme', 'oppo'],
  ['OPLUS', 'x', 'oppo'],
  ['vivo', 'vivo', 'vivo'],
  ['vivo', 'iQOO', 'vivo'],
  ['OnePlus', 'OnePlus', 'oneplus'],
  ['Google', 'google', 'other'],
  ['', '', 'other'],
];

describe('makerFamily', () => {
  it.each(MAKERS)('%s / %s → %s', (m, b, expected) => {
    expect(makerFamily(m, b)).toBe(expected);
  });
});

describe('evaluateReadiness', () => {
  it('her şey hazırsa her madde hazır, üretici yoksa uygulanmaz', () => {
    const items = byId({});
    expect(items.notifications).toEqual({id: 'notifications', state: 'ready', fix: null});
    expect(items.channel.state).toBe('ready');
    expect(items.exactAlarm.state).toBe('ready');
    expect(items.battery.state).toBe('ready');
    expect(items.maker).toEqual({id: 'maker', state: 'notApplicable', fix: null});
  });

  it('izin yoksa sorulabiliyorsa ister, sorulamıyorsa ayarları açar', () => {
    expect(byId({notificationsAuthorized: false}).notifications.fix).toBe('requestNotifications');
    expect(
      byId({notificationsAuthorized: false, canAskNotifications: false}).notifications.fix,
    ).toBe('openNotificationSettings');
  });

  it('izin yokken kanal değerlendirilmez', () => {
    expect(byId({notificationsAuthorized: false, channelBlocked: true}).channel).toEqual({
      id: 'channel',
      state: 'notApplicable',
      fix: null,
    });
    expect(byId({channelBlocked: true}).channel.fix).toBe('openChannelSettings');
  });

  it('tam zamanlı alarm ve pil düzeltmeleri', () => {
    expect(byId({exactAlarmAllowed: false}).exactAlarm.fix).toBe('openAlarmSettings');
    expect(byId({batteryOptimized: true}).battery.fix).toBe('requestBatteryExemption');
  });

  it('üretici maddesi onaylanana kadar kontrol edilmeli', () => {
    expect(byId({maker: 'xiaomi'}).maker).toEqual({
      id: 'maker',
      state: 'check',
      fix: 'openMakerSettings',
    });
    expect(byId({maker: 'xiaomi', makerConfirmed: true}).maker.state).toBe('ready');
  });
});

describe('readinessSummary', () => {
  it('hazır, kontrol ve sayılı hazır değil', () => {
    expect(readinessSummary(evaluateReadiness(READY))).toEqual({kind: 'ready'});
    expect(readinessSummary(evaluateReadiness({...READY, maker: 'samsung'}))).toEqual({
      kind: 'check',
    });
    expect(
      readinessSummary(
        evaluateReadiness({...READY, maker: 'samsung', batteryOptimized: true, exactAlarmAllowed: false}),
      ),
    ).toEqual({kind: 'notReady', count: 2});
  });
});

describe('shouldShowHomeNotice', () => {
  const notReady = evaluateReadiness({...READY, batteryOptimized: true});
  const onlyCheck = evaluateReadiness({...READY, maker: 'vivo'});
  const now = 1_000_000_000_000;
  const hour = 60 * 60 * 1000;

  it('yalnızca hazır olmayan madde ve açık bildirimlerle', () => {
    expect(shouldShowHomeNotice(notReady, true, undefined, now)).toBe(true);
    expect(shouldShowHomeNotice(notReady, false, undefined, now)).toBe(false);
    expect(shouldShowHomeNotice(onlyCheck, true, undefined, now)).toBe(false);
  });

  it('kapatıldıktan sonra 7 gün gizli', () => {
    expect(shouldShowHomeNotice(notReady, true, now - (NOTICE_SNOOZE_MS - hour), now)).toBe(false);
    expect(shouldShowHomeNotice(notReady, true, now - NOTICE_SNOOZE_MS, now)).toBe(true);
  });
});
