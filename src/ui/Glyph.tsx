import React from 'react';
import Svg, {Circle, Line, Path, Rect} from 'react-native-svg';
import {useTheme} from '../theme/ThemeProvider';

export type GlyphName =
  | 'success'
  | 'info'
  | 'warning'
  | 'location'
  | 'qibla'
  | 'reminder'
  | 'night'
  | 'chevron'
  | 'locate'
  | 'settings';

export type GlyphTone = 'ink' | 'muted' | 'accent';

export interface GlyphProps {
  name: GlyphName;
  size?: 16 | 20 | 24;
  tone?: GlyphTone;
}

export const GLYPH_NAMES: readonly GlyphName[] = [
  'success',
  'info',
  'warning',
  'location',
  'qibla',
  'reminder',
  'night',
  'chevron',
  'locate',
  'settings',
];

/** Tek çizgi kalınlığı (24 ızgarada). DESIGN.md "Glifler". */
export const GLYPH_STROKE = 1.5;

type Part =
  | {kind: 'line'; x1: number; y1: number; x2: number; y2: number}
  | {kind: 'node'; x: number; y: number; size?: number}
  | {kind: 'ring'; cx: number; cy: number; r: number}
  | {kind: 'path'; d: string};

const line = (x1: number, y1: number, x2: number, y2: number): Part => ({
  kind: 'line',
  x1,
  y1,
  x2,
  y2,
});
/** Kare düğüm; (x, y) merkez. */
const node = (x: number, y: number, size = 4): Part => ({kind: 'node', x, y, size});

/**
 * Glif çizimleri: cetvel, çentik, gerektiğinde halka, kare düğüm.
 * Kurallar ve anlamlar: specs/003-design-direction/contracts/glyphs.md.
 */
const GLYPHS: Record<GlyphName, Part[]> = {
  // Tamamlanmış ölçü: yatay cetvel, beş çentik, sonda düğüm.
  success: [
    line(3, 12, 17, 12),
    line(4, 12, 4, 15),
    line(7.5, 12, 7.5, 14),
    line(11, 12, 11, 15),
    line(14.5, 12, 14.5, 14),
    node(19, 12),
  ],
  // Cetvelden yapılmış "i": düğüm üstte, dikey çizgi altta.
  info: [node(12, 5), line(12, 10, 12, 21), line(9, 21, 15, 21)],
  // Dikkat: cetvelden yapılmış "!": dikey çizgi, altında düğüm.
  warning: [line(12, 3, 12, 14), node(12, 19, 4.5)],
  // Nişangâh: ortası açık iki cetvel, merkezde düğüm.
  location: [
    line(12, 2, 12, 8),
    line(12, 16, 12, 22),
    line(2, 12, 8, 12),
    line(16, 12, 22, 12),
    node(12, 12),
  ],
  // Pusula: halka, dört yön çentiği, kıble yönünde (151°) düğüm.
  qibla: [
    {kind: 'ring', cx: 12, cy: 12, r: 9},
    line(12, 3, 12, 6),
    line(21, 12, 18, 12),
    line(12, 21, 12, 18),
    line(3, 12, 6, 12),
    node(14.6, 16.6, 3),
  ],
  // Hatırlatma: Gün Çizgisi'nin dikey ekseni, üstte sıradaki vakit düğümü.
  reminder: [
    line(12, 8, 12, 22),
    line(8.5, 11, 12, 11),
    line(9.5, 15, 12, 15),
    line(8.5, 19, 12, 19),
    node(12, 4),
  ],
  // Gece: ufuk çizgisi, altında çentikler ve düğüm (güneş ufkun altında).
  night: [
    line(2, 9, 22, 9),
    line(6, 9, 6, 12),
    line(12, 9, 12, 11),
    line(18, 9, 18, 12),
    node(12, 17),
  ],
  // Gezinme oku: tek açılı glif, keskin uç.
  chevron: [{kind: 'path', d: 'M9 5 L16 12 L9 19'}],
  // "Beni bul": düğümsüz nişangâh, düğüm sağ üstte.
  locate: [
    line(12, 4, 12, 9),
    line(12, 15, 12, 20),
    line(4, 12, 9, 12),
    line(15, 12, 20, 12),
    node(18.5, 5.5, 3.5),
  ],
  // Ayarlar: üç cetvel, her birinde farklı yerde bir sürgü düğümü.
  settings: [
    line(3, 6, 21, 6),
    node(15, 6, 5),
    line(3, 12, 21, 12),
    node(8, 12, 5),
    line(3, 18, 21, 18),
    node(17, 18, 5),
  ],
};

/**
 * Projenin kendi glifleri. Varsayılan olarak süstür: ekran okuyucudan gizlenir,
 * anlamı yanındaki metin veya kontrolün etiketi taşır.
 */
export function Glyph({name, size = 24, tone = 'ink'}: GlyphProps) {
  const {palette} = useTheme();
  const color =
    tone === 'accent' ? palette.accent : tone === 'muted' ? palette.inkMuted : palette.ink;

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      importantForAccessibility="no-hide-descendants">
      {GLYPHS[name].map((part, index) => {
        switch (part.kind) {
          case 'line':
            return (
              <Line
                key={index}
                x1={part.x1}
                y1={part.y1}
                x2={part.x2}
                y2={part.y2}
                stroke={color}
                strokeWidth={GLYPH_STROKE}
                strokeLinecap="square"
              />
            );
          case 'node': {
            const s = part.size ?? 4;
            return (
              <Rect
                key={index}
                x={part.x - s / 2}
                y={part.y - s / 2}
                width={s}
                height={s}
                fill={color}
              />
            );
          }
          case 'ring':
            return (
              <Circle
                key={index}
                cx={part.cx}
                cy={part.cy}
                r={part.r}
                stroke={color}
                strokeWidth={GLYPH_STROKE}
                fill="none"
              />
            );
          case 'path':
            return (
              <Path
                key={index}
                d={part.d}
                stroke={color}
                strokeWidth={GLYPH_STROKE}
                strokeLinecap="square"
                strokeLinejoin="miter"
                fill="none"
              />
            );
        }
      })}
    </Svg>
  );
}
