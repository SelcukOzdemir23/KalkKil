import {describe, expect, it} from '@jest/globals';
import {readFileSync} from 'fs';
import {join} from 'path';

import {darkPalette, lightPalette} from '../../src/theme/palette';

const COLORS = join(__dirname, '../../android/app/src/main/res/values/colors.xml');

function nativeColor(name: string): string {
  const xml = readFileSync(COLORS, 'utf8');
  const match = new RegExp(`<color name="${name}">(#[0-9A-Fa-f]{6})</color>`).exec(xml);
  if (!match) {
    throw new Error(`colors.xml içinde ${name} yok`);
  }
  return match[1].toUpperCase();
}

describe('Yerel renkler paletle aynı', () => {
  it.each([
    ['kk_ground_light', lightPalette.background],
    ['kk_ink_light', lightPalette.ink],
    ['kk_accent_light', lightPalette.accent],
    ['kk_ground_dark', darkPalette.background],
    ['kk_ink_dark', darkPalette.ink],
    ['kk_accent_dark', darkPalette.accent],
  ])('%s = %s', (name: string, hex: string) => {
    expect(nativeColor(name)).toBe(hex.toUpperCase());
  });
});
