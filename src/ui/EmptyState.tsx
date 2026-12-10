import React from 'react';
import {ScrollView, View} from 'react-native';
import {useTheme} from '../theme/ThemeProvider';
import {touchTarget} from '../theme/tokens';
import {Glyph, type GlyphName} from './Glyph';
import {Text} from './Text';
import {Touchable} from './Touchable';

interface EmptyStateProps {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  glyph?: GlyphName;
}

/**
 * Ekranın boş kaldığı durumlar için (ör. konum seçilmemiş).
 *
 * Boş ekran bırakmak yerine ne olduğunu ve ne yapılacağını söyler.
 */
export function EmptyState({
  title,
  body,
  actionLabel,
  onAction,
  glyph = 'location',
}: EmptyStateProps) {
  const {palette, spacing, radius} = useTheme();

  return (
    <ScrollView
      style={{flex: 1, backgroundColor: palette.background}}
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.xxxl,
        paddingVertical: spacing.xxl,
      }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: palette.hairline,
          backgroundColor: palette.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.xl,
        }}>
        <Glyph name={glyph} tone="accent" />
      </View>

      <Text variant="title" accessibilityRole="header" style={{textAlign: 'center'}}>
        {title}
      </Text>

      <Text
        variant="caption"
        tone="muted"
        style={{textAlign: 'center', marginTop: spacing.sm, maxWidth: 280}}>
        {body}
      </Text>

      {actionLabel && onAction && (
        <Touchable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={{marginTop: spacing.xl}}
          contentStyle={({pressed}) => ({
            minHeight: touchTarget,
            justifyContent: 'center',
            paddingHorizontal: spacing.xl,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: palette.hairlineStrong,
            backgroundColor: pressed ? palette.accentSoft : 'transparent',
          })}>
          <Text variant="label" tone="accent">
            {actionLabel}
          </Text>
        </Touchable>
      )}
    </ScrollView>
  );
}
