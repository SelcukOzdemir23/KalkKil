import React from 'react';
import {View} from 'react-native';
import {useTheme} from '../theme/ThemeProvider';
import {touchTarget} from '../theme/tokens';
import {Text} from './Text';
import {Touchable} from './Touchable';

export interface SegmentedOption<T> {
  label: string;
  value: T;
}

interface SegmentedProps<T> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Ekran okuyucu için grubun adı. */
  accessibilityLabel: string;
}

/**
 * Tek seçimli düğme grubu (spec 006). Zemin rengindeki bir oluk; seçili
 * parça vurgu renginde. Her parça `Touchable` ile en az 48 dp.
 * Uzun etiket büyük yazı ölçeğinde iki satıra iner, kesilmez.
 */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedProps<T>) {
  const {palette, radius, spacing} = useTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        backgroundColor: palette.background,
        borderRadius: radius.xl + spacing.xs,
        padding: spacing.xs,
      }}>
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Touchable
            key={String(option.value)}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{checked: selected}}
            style={{flex: 1}}
            contentStyle={({pressed}) => ({
              minHeight: touchTarget - spacing.sm,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: spacing.xs,
              borderRadius: radius.xl,
              backgroundColor: selected ? palette.accent : 'transparent',
              opacity: pressed ? 0.75 : 1,
            })}>
            <Text
              variant="label"
              tone={selected ? 'inverse' : 'muted'}
              style={{textAlign: 'center'}}>
              {option.label}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}
