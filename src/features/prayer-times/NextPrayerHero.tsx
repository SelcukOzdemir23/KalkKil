import React from 'react';
import {View} from 'react-native';
import {PrayerEntry} from '../../domain/prayer';
import {A11Y_MESSAGES, HOME_MESSAGES, PRAYER_LABELS} from '../../i18n/tr';
import {useTheme} from '../../theme/ThemeProvider';
import {Text} from '../../ui/Text';
import {formatTime} from '../../utils/format';

interface NextPrayerHeroProps {
  nextPrayer: PrayerEntry | null;
  countdown: string;
}

/**
 * Ana ekranın odağı: sıradaki vakit ve kalan süre.
 *
 * Ekranda tek bir baskın sayı var; diğer her şey onun etrafında sakin duruyor.
 */
export function NextPrayerHero({nextPrayer, countdown}: NextPrayerHeroProps) {
  const {spacing, palette, radius} = useTheme();
  const card = {
    backgroundColor: palette.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
  };

  if (!nextPrayer) {
    return (
      <View style={card}>
        <Text variant="title">{HOME_MESSAGES.tomorrow}</Text>
        <Text variant="caption" tone="muted" style={{marginTop: spacing.xs}}>
          {HOME_MESSAGES.tomorrowPreparing}
        </Text>
      </View>
    );
  }

  const name = PRAYER_LABELS[nextPrayer.key];
  // Ekran okuyucu için dakika çözünürlüğü: etiket dakikada bir değişir, saniyede değil.
  const leftMinutes = Math.max(0, Math.ceil((nextPrayer.time.getTime() - Date.now()) / 60000));
  const spoken = A11Y_MESSAGES.countdown(name, Math.floor(leftMinutes / 60), leftMinutes % 60);

  return (
    <View style={card}>
      <Text variant="label" tone="accent" accessibilityRole="header">
        {HOME_MESSAGES.nextPrayer}
      </Text>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginTop: spacing.sm,
        }}>
        <Text variant="title">{name}</Text>
        <Text variant="time" tone="muted">
          {formatTime(nextPrayer.time)}
        </Text>
      </View>

      <View
        accessible
        accessibilityLabel={spoken}
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          marginTop: spacing.lg,
        }}>
        <Text variant="numeric">{countdown}</Text>
        <Text variant="body" tone="muted" style={{marginLeft: spacing.sm}}>
          {HOME_MESSAGES.remaining}
        </Text>
      </View>
    </View>
  );
}
