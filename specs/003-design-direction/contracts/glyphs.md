# Contract: project glyph set

## Rules

- Canvas 24 × 24, content inside 2–22.
- One stroke weight: 1.5. `strokeLinecap="square"`, `strokeLinejoin="miter"`, no fill except
  square nodes.
- Vocabulary: rule (straight line), ticks (short perpendicular lines), ring (only where the
  object is round, e.g. the compass), square node (filled, 4 × 4 unless stated).
- No curves except a ring, no rounded corners, no second colour. Tone comes from the palette.

## The set

| Name | Replaces | Drawing |
|---|---|---|
| `success` | (new) | horizontal rule with 5 ticks; a node at the right end |
| `info` | (new) | vertical rule with a node above it, like a lowercase "i" built from a scale |
| `warning` | AlertTriangle | an exclamation mark built from the scale: vertical rule (y 3–14) and a 4.5 square node below it (y 17–21) |
| `location` | MapPin | crosshair (two rules with a 6 gap in the middle) around a square node |
| `qibla` | Compass | ring r 9 with 4 ticks (N, E, S, W) and a node near the ring at 151° |
| `reminder` | Bell | vertical rule with 3 ticks; node at the top, like a timeline "next" |
| `night` | Moon | horizon rule with 3 ticks below; node under the horizon |
| `chevron` | ChevronRight | two strokes meeting at a miter point (the only angle glyph) |
| `locate` | Navigation | crosshair without node and a node at the centre offset up-right, meaning "find me" |

The drawings are given as SVG path data in `src/ui/Glyph.tsx`. Each glyph is reviewed in light
and dark theme at 16, 20 and 24 dp.

## Component API

```ts
type GlyphName = 'success' | 'info' | 'warning' | 'location' | 'qibla'
  | 'reminder' | 'night' | 'chevron' | 'locate';

interface GlyphProps {
  name: GlyphName;
  size?: 16 | 20 | 24;          // default 24
  tone?: 'ink' | 'muted' | 'accent'; // default 'ink'
}
```

- Decorative by default: `accessible={false}` and `importantForAccessibility="no"`. The
  surrounding control carries the label.
- No raw colours. The tone maps to `palette.ink`, `palette.inkMuted` or `palette.accent`.

## Acceptance

- `lucide-react-native` is not in `package.json` and not imported anywhere (SC-001,
  `ui-rules.test.ts`).
- `AlertModal` takes `kind` and shows the matching glyph. The success alerts in Settings use
  `kind="success"`.
