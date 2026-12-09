import React from 'react';
import {useTheme} from '../theme/ThemeProvider';
import {Text} from './Text';
import {Touchable} from './Touchable';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

/**
 * Seçilebilir etiket. Yarıçap `radius.md` (etkileşimli öğe kuralı). Görünen
 * yüzey küçük; dokunma alanı `Touchable` ile 48 dp.
 */
export function Chip({label, selected, onPress}: ChipProps) {
  const {palette, radius, spacing} = useTheme();

  return (
    <Touchable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{selected}}
      contentStyle={({pressed}) => ({
        paddingVertical: spacing.sm + 1,
        paddingHorizontal: spacing.lg - 2,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: selected ? palette.accent : palette.hairlineStrong,
        backgroundColor: selected ? palette.accentSoft : 'transparent',
        opacity: pressed ? 0.75 : 1,
      })}>
      <Text variant="label" tone={selected ? 'accent' : 'muted'}>
        {label}
      </Text>
    </Touchable>
  );
}
