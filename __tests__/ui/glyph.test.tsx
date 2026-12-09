import {describe, expect, it} from '@jest/globals';
import React from 'react';
import {writeFileSync} from 'fs';
import renderer, {act, type ReactTestInstance} from 'react-test-renderer';

import {GLYPH_NAMES, GLYPH_STROKE, Glyph, type GlyphName} from '../../src/ui/Glyph';
import {ThemeProvider} from '../../src/theme/ThemeProvider';
import {darkPalette, lightPalette} from '../../src/theme/palette';

function render(name: GlyphName, isDark: boolean, size: 16 | 20 | 24 = 24) {
  let tree: renderer.ReactTestRenderer | undefined;
  act(() => {
    tree = renderer.create(
      <ThemeProvider isDark={isDark}>
        <Glyph name={name} size={size} tone="accent" />
      </ThemeProvider>,
    );
  });
  if (!tree) {
    throw new Error('render edilemedi');
  }
  return tree.root;
}

/** Svg içindeki çizim öğeleri (Line, Rect, Circle, Path). */
function parts(root: ReactTestInstance): ReactTestInstance[] {
  return root.findAll(
    node =>
      typeof node.type !== 'string' &&
      ['Line', 'Rect', 'Circle', 'Path'].includes(
        (node.type as {displayName?: string; name?: string}).displayName ??
          (node.type as {name?: string}).name ??
          '',
      ),
  );
}

function kind(node: ReactTestInstance): string {
  const type = node.type as {displayName?: string; name?: string};
  return type.displayName ?? type.name ?? '';
}

describe('Glyph', () => {
  it.each(GLYPH_NAMES.map(n => [n]))('%s yalnızca palet rengini ve kurala uygun çizgiyi kullanır', (name: GlyphName) => {
    for (const [isDark, palette] of [
      [false, lightPalette],
      [true, darkPalette],
    ] as const) {
      const drawn = parts(render(name, isDark));
      expect(drawn.length).toBeGreaterThan(0);
      for (const part of drawn) {
        const {stroke, fill, strokeWidth, strokeLinecap} = part.props as Record<string, unknown>;
        if (kind(part) === 'Rect') {
          expect(fill).toBe(palette.accent);
        } else {
          expect(stroke).toBe(palette.accent);
          expect(strokeWidth).toBe(GLYPH_STROKE);
          if (kind(part) !== 'Circle') {
            expect(strokeLinecap).toBe('square');
          }
        }
      }
    }
  });

  it.each([16, 20, 24] as const)('%i dp boyutunda çizilir', (size: 16 | 20 | 24) => {
    const svg = render('qibla', false, size).findAll(
      node => (node.props as {viewBox?: string}).viewBox === '0 0 24 24',
    )[0];
    expect((svg.props as {width: number}).width).toBe(size);
  });

  it('süs olarak ekran okuyucudan gizlenir', () => {
    const svg = render('info', false).findAll(
      node => (node.props as {viewBox?: string}).viewBox === '0 0 24 24',
    )[0];
    expect((svg.props as {accessible: boolean}).accessible).toBe(false);
  });

  // İnceleme için: GLYPH_SHEET=/yol.svg npm test -- glyph
  const sheet = process.env.GLYPH_SHEET;
  if (sheet) {
    it('inceleme sayfasını yazar', () => {
      const cells = GLYPH_NAMES.map((name, i) => {
        const body = parts(render(name, false))
          .map(part => {
            const p = part.props as Record<string, unknown>;
            const attrs = Object.entries(p)
              .filter(([k]) => !['children'].includes(k))
              .map(([k, v]) => `${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${String(v)}"`)
              .join(' ');
            return `<${kind(part).toLowerCase()} ${attrs}/>`;
          })
          .join('');
        return `<g transform="translate(${(i % 9) * 32 + 4} 4)">${body}</g>`;
      });
      writeFileSync(
        sheet,
        `<svg xmlns="http://www.w3.org/2000/svg" width="292" height="32" viewBox="0 0 292 32"><rect width="292" height="32" fill="${lightPalette.background}"/>${cells.join('')}</svg>`,
      );
    });
  }
});
