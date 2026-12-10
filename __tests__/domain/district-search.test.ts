import {describe, expect, it} from '@jest/globals';

import {DISTRICT_ALIASES, DISTRICTS} from '../../src/data/districts';
import {resolveDistrict, searchDistrictsWithAliases} from '../../src/domain/district-search';

const keys = new Set(DISTRICTS.map(d => `${d.province}/${d.name}`));

describe('kopya kayıtlar', () => {
  it('listede aynı ilçe iki kez yok', () => {
    expect(keys.size).toBe(DISTRICTS.length);
    expect(DISTRICTS.some(d => d.name === 'MERKEZ' && d.province === 'ADIYAMAN')).toBe(false);
  });

  it('her takma ad listedeki yayımlanan bir kayda gider', () => {
    expect(Object.keys(DISTRICT_ALIASES).length).toBe(73);
    for (const [alias, target] of Object.entries(DISTRICT_ALIASES)) {
      expect(keys.has(alias)).toBe(false);
      const district = DISTRICTS.find(d => `${d.province}/${d.name}` === target);
      expect(district?.approximate).toBeFalsy();
    }
  });

  it('eski kayıtlı seçim asıl kayda çözülür', () => {
    expect(resolveDistrict('ADIYAMAN', 'MERKEZ')?.name).toBe('ADIYAMAN');
    expect(resolveDistrict('AĞRI', 'DOĞUBAYAZIT')?.name).toBe('DOĞUBEYAZIT');
    expect(resolveDistrict('İSTANBUL', 'KADIKÖY')?.approximate).toBe(true);
    expect(resolveDistrict('YOK', 'YOK')).toBeUndefined();
  });

  it('kopyanın adıyla arama asıl kaydı bulur, bir kez', () => {
    const results = searchDistrictsWithAliases('marmaraereğlisi');
    expect(results.map(d => d.name)).toEqual(['M.EREĞLİSİ']);
    const yenipazar = searchDistrictsWithAliases('yenipazar').filter(d => d.province === 'AYDIN');
    expect(yenipazar).toHaveLength(1);
  });
});
