import {describe, expect, it} from '@jest/globals';

import {resolveLocationPermission} from '../../src/domain/location-permission';

// specs/001-privacy-proof/data-model.md → LocationPermission
describe('resolveLocationPermission', () => {
  it('hassas izin verildiyse precise', () => {
    expect(resolveLocationPermission('granted', 'granted')).toBe('precise');
    expect(resolveLocationPermission('granted', 'denied')).toBe('precise');
  });

  it('yalnızca yaklaşık izin verildiyse approximate (Android 12+ "Yaklaşık")', () => {
    expect(resolveLocationPermission('denied', 'granted')).toBe('approximate');
    expect(resolveLocationPermission('blocked', 'granted')).toBe('approximate');
  });

  it('hiçbiri verilmediyse denied', () => {
    expect(resolveLocationPermission('denied', 'denied')).toBe('denied');
    expect(resolveLocationPermission('blocked', 'blocked')).toBe('denied');
    expect(resolveLocationPermission('unavailable', 'unavailable')).toBe(
      'denied',
    );
  });

  it('limited izni verilmiş sayar', () => {
    expect(resolveLocationPermission('limited', 'denied')).toBe('precise');
    expect(resolveLocationPermission('denied', 'limited')).toBe('approximate');
  });
});
