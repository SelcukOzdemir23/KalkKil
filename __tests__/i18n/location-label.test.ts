import {describe, expect, it} from '@jest/globals';
import {locationLabel} from '../../src/i18n/tr';

describe('locationLabel (FR-007)', () => {
  it('il merkezinde yalnızca il adı', () => {
    expect(locationLabel({province: 'İSTANBUL', name: 'İSTANBUL'})).toBe('İstanbul');
  });
  it('ilçe, il', () => {
    expect(locationLabel({province: 'İSTANBUL', name: 'KADIKÖY'})).toBe('Kadıköy, İstanbul');
  });
  it('Türkçe büyük/küçük harf', () => {
    expect(locationLabel({province: 'ŞANLIURFA', name: 'EYYÜBİYE'})).toBe('Eyyübiye, Şanlıurfa');
    expect(locationLabel({province: 'IĞDIR', name: 'ARALIK'})).toBe('Aralık, Iğdır');
  });
});
