import React from 'react';
import {View} from 'react-native';

import {READINESS_MESSAGES as M} from '../../i18n/tr';
import {useTheme} from '../../theme/ThemeProvider';
import {Glyph} from '../../ui/Glyph';
import {Text} from '../../ui/Text';
import {Touchable} from '../../ui/Touchable';

/** Ana ekran notu: bir ayar hatırlatmaları engelleyebilir (spec 004, FR-012). */
export function ReadinessNotice({onOpen, onDismiss}: {onOpen: () => void; onDismiss: () => void}) {
  const {palette, spacing, radius} = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        marginTop: spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: palette.hairlineStrong,
        borderRadius: radius.md,
        paddingLeft: spacing.md,
      }}>
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={M.notice}
        onPress={onOpen}
        style={{flex: 1}}
        contentStyle={({pressed}) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          paddingVertical: spacing.md,
          opacity: pressed ? 0.6 : 1,
        })}>
        <Glyph name="reminder" tone="accent" size={20} />
        <Text variant="body" style={{flex: 1}}>
          {M.notice}
        </Text>
      </Touchable>
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={M.noticeClose}
        onPress={onDismiss}
        contentStyle={({pressed}) => ({
          justifyContent: 'center',
          paddingHorizontal: spacing.md,
          opacity: pressed ? 0.6 : 1,
        })}>
        <Text variant="label" tone="muted">
          {M.close}
        </Text>
      </Touchable>
    </View>
  );
}
