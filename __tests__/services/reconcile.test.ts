import {beforeEach, describe, expect, it, jest} from '@jest/globals';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-permissions', () => ({
  PERMISSIONS: {ANDROID: {ACCESS_FINE_LOCATION: 'fine', ACCESS_COARSE_LOCATION: 'coarse'}},
  checkMultiple: jest.fn(),
  requestMultiple: jest.fn(),
}));

import {DISTRICTS} from '../../src/data/districts';
import {reconcileStoredDistrict} from '../../src/services/location';
import {getLocation, removeValue, saveLocation} from '../../src/services/storage';

const find = (province: string, name: string) =>
  DISTRICTS.find(d => d.province === province && d.name === name)!;

describe('reconcileStoredDistrict (research.md Karar 6)', () => {
  beforeEach(async () => {
    for (const key of ['location.latitude', 'location.longitude', 'location.city', 'location.district']) {
      await removeValue(key);
    }
  });

  it('il merkezi koordinatında kalmış KADIKÖY seçimini kendi koordinatına taşır', () => {
    const istanbul = find('İSTANBUL', 'İSTANBUL');
    const kadikoy = find('İSTANBUL', 'KADIKÖY');
    saveLocation(istanbul.latitude, istanbul.longitude, 'İSTANBUL', 'KADIKÖY');

    expect(reconcileStoredDistrict()).toBe(true);
    const stored = getLocation()!;
    expect(stored.latitude).toBe(kadikoy.latitude);
    expect(stored.longitude).toBe(kadikoy.longitude);
    expect(stored.city).toBe('İSTANBUL');
    expect(stored.district).toBe('KADIKÖY');
  });

  it('yayımlanan ilçede değişiklik yapmaz', () => {
    const kartal = find('İSTANBUL', 'KARTAL');
    saveLocation(kartal.latitude, kartal.longitude, 'İSTANBUL', 'KARTAL');
    expect(reconcileStoredDistrict()).toBe(false);
    expect(getLocation()!.latitude).toBe(kartal.latitude);
  });

  it('bilinmeyen adlarda hiçbir şeye dokunmaz', () => {
    saveLocation(40, 30, 'YOKİL', 'YOKİLÇE');
    expect(reconcileStoredDistrict()).toBe(false);
    expect(getLocation()!.latitude).toBe(40);
  });

  it('konum yoksa false', () => {
    expect(reconcileStoredDistrict()).toBe(false);
  });
});
