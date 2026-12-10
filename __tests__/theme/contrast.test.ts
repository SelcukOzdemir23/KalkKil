import {describe, expect, it} from '@jest/globals';

import {darkPalette, lightPalette, type Palette} from '../../src/theme/palette';

type Rgb = [number, number, number];

function parse(color: string): {rgb: Rgb; alpha: number} {
  const hex = /^#([0-9a-f]{6})$/i.exec(color);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return {rgb: [(n >> 16) & 255, (n >> 8) & 255, n & 255], alpha: 1};
  }
  const rgba = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(color);
  if (rgba) {
    return {
      rgb: [Number(rgba[1]), Number(rgba[2]), Number(rgba[3])],
      alpha: Number(rgba[4]),
    };
  }
  throw new Error(`Renk okunamadı: ${color}`);
}

/** Yarı saydam rengi zeminin üstüne bindirir. */
function over(color: string, ground: string): Rgb {
  const fg = parse(color);
  const bg = parse(ground).rgb;
  return fg.rgb.map((c, i) => c * fg.alpha + bg[i] * (1 - fg.alpha)) as Rgb;
}

function luminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(color: string, ground: string): number {
  const a = luminance(over(color, ground));
  const b = luminance(parse(ground).rgb);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const TEXT: (keyof Palette)[] = ['ink', 'inkMuted', 'accent', 'success'];
const GRAPHICS: (keyof Palette)[] = ['inkSubtle', 'compassSouth', 'needle'];
const GROUNDS: (keyof Palette)[] = ['background', 'surface'];

describe.each([
  ['açık', lightPalette],
  ['koyu', darkPalette],
])('%s tema kontrastı (WCAG AA)', (_name: string, palette: Palette) => {
  for (const ground of GROUNDS) {
    it.each(TEXT)(`%s metni ${ground} üstünde ≥ 4.5:1`, (role: keyof Palette) => {
      expect(contrast(palette[role], palette[ground])).toBeGreaterThanOrEqual(4.5);
    });
    it.each(GRAPHICS)(`%s grafiği ${ground} üstünde ≥ 3:1`, (role: keyof Palette) => {
      expect(contrast(palette[role], palette[ground])).toBeGreaterThanOrEqual(3);
    });
  }

  it('vurgu üstündeki ters metin (inverse) ≥ 4.5:1', () => {
    expect(contrast(palette.background, palette.accent)).toBeGreaterThanOrEqual(4.5);
  });
});
