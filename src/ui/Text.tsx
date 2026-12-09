import React from 'react';
import {Text as RNText, TextProps, TextStyle} from 'react-native';
import {useTheme} from '../theme/ThemeProvider';
import {fontScaleCap, type TextVariant} from '../theme/tokens';
import {upperTr} from '../i18n/casing';

export type TextTone =
  | 'primary'
  | 'muted'
  | 'subtle'
  | 'accent'
  | 'success'
  | 'inverse';

export interface TextPropsWithVariant extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
}

/**
 * Uygulamanın tek metin bileşeni.
 *
 * Renk ve tipografi temadan gelir; ekranlar ham `fontSize`/`color` yazmaz.
 * Yeni bir metin stili gerekiyorsa `theme/tokens.ts` içindeki ölçeğe eklenir.
 *
 * `label` varyantında metin `upperTr` ile büyütülür (Türkçe kuralı).
 * `numeric` ve `measure` sistem yazı ölçeğiyle en fazla `fontScaleCap` kadar
 * büyür; diğerleri sınırsız.
 */
export function Text({
  variant = 'body',
  tone = 'primary',
  style,
  children,
  maxFontSizeMultiplier,
  ...rest
}: TextPropsWithVariant) {
  const theme = useTheme();
  const {palette} = theme;

  const toneColor: Record<TextTone, string> = {
    primary: palette.ink,
    muted: palette.inkMuted,
    subtle: palette.inkSubtle,
    accent: palette.accent,
    success: palette.success,
    inverse: palette.background,
  };

  const base = theme.typography[variant] as TextStyle;

  const content =
    variant === 'label' ? React.Children.map(children, upperChild) : children;

  return (
    <RNText
      {...rest}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? fontScaleCap[variant]}
      style={[base, {color: toneColor[tone]}, style]}>
      {content}
    </RNText>
  );
}

function upperChild(child: React.ReactNode): React.ReactNode {
  return typeof child === 'string' ? upperTr(child) : child;
}
