import {describe, expect, it} from '@jest/globals';

import {upperTr} from '../../src/i18n/casing';

describe('upperTr', () => {
  it.each([
    ['Yenile', 'YENİLE'],
    ['Bildirimler', 'BİLDİRİMLER'],
    ['Kıble', 'KIBLE'],
    ['ışık', 'IŞIK'],
    ['iğne ve ılık', 'İĞNE VE ILIK'],
    ['Öğle · çarşı', 'ÖĞLE · ÇARŞI'],
  ])('%s → %s', (input: string, expected: string) => {
    expect(upperTr(input)).toBe(expected);
  });

  it('leaves digits, punctuation and already uppercase text unchanged', () => {
    expect(upperTr('17.42 · KALAN')).toBe('17.42 · KALAN');
    expect(upperTr('İSTANBUL')).toBe('İSTANBUL');
  });
});
