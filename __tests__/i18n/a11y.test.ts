import {describe, expect, it} from '@jest/globals';
import {A11Y_MESSAGES} from '../../src/i18n/tr';

describe('A11Y_MESSAGES (FR-011)', () => {
  it('vakit satırı', () => {
    expect(A11Y_MESSAGES.prayerRow('Akşam', '17:42', 'next')).toBe('Akşam, 17.42, sıradaki vakit');
    expect(A11Y_MESSAGES.prayerRow('İmsak', '06:21', 'passed')).toBe('İmsak, 06.21, geçti');
    expect(A11Y_MESSAGES.prayerRow('Yatsı', '19:09', 'later')).toBe('Yatsı, 19.09');
  });
  it('kalan süre saat ve dakikayla okunur', () => {
    expect(A11Y_MESSAGES.countdown('Akşam', 1, 12)).toBe('Akşam vaktine 1 saat 12 dakika kaldı');
    expect(A11Y_MESSAGES.countdown('Akşam', 0, 5)).toBe('Akşam vaktine 5 dakika kaldı');
    expect(A11Y_MESSAGES.countdown('Akşam', 2, 0)).toBe('Akşam vaktine 2 saat kaldı');
  });
  it('kıble okuması; hizalıyken yön söylenmez', () => {
    expect(A11Y_MESSAGES.qiblaReading(151.4, 12)).toBe('Kıble 151 derece. Sağa 12 derece dön.');
    expect(A11Y_MESSAGES.qiblaReading(151, -30)).toBe('Kıble 151 derece. Sola 30 derece dön.');
    expect(A11Y_MESSAGES.qiblaReading(151, 0)).toBe('Kıble 151 derece.');
    expect(A11Y_MESSAGES.qiblaReading(151, null)).toBe('Kıble 151 derece.');
  });
  it('sekme', () => {
    expect(A11Y_MESSAGES.tab('Vakitler', true)).toBe('Vakitler sekmesi, seçili');
    expect(A11Y_MESSAGES.tab('Kıble', false)).toBe('Kıble sekmesi');
  });
});
