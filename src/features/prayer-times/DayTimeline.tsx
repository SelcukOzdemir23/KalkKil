import React from 'react';
import {View} from 'react-native';
import {PrayerEntry} from '../../domain/prayer';
import {PRAYER_LABELS} from '../../i18n/tr';
import {useTheme} from '../../theme/ThemeProvider';
import {Text} from '../../ui/Text';
import {formatTime} from '../../utils/format';
import {daylightLayout, type SkyTone} from './daylight';
import {ROW_TONE, rowLabel, rowState} from './rowState';

interface DayTimelineProps {
  entries: PrayerEntry[];
  now: Date;
}

const ROW = 52;
const BAND_X = 22;
const BAND_W = 6;
const RING = 14;
const LABEL_LEFT = 44;

/**
 * Gün ışığı şeridi (spec 006): altı vakit eşit aralıklı satırlarda, solda
 * gökyüzünün hâlini gösteren ince bir bant. Gece lacivert, şafak ve akşam
 * turuncu, gündüz sarı. Geçen kısım soluk; "şimdi" bant üzerinde vurgu
 * renginde bir halka.
 *
 * Yerleşim hesabı `daylight.ts`'te, burada yalnızca çizim var.
 */
export function DayTimeline({entries, now}: DayTimelineProps) {
  const {palette, spacing, radius} = useTheme();

  if (entries.length === 0) {
    return null;
  }

  const layout = daylightLayout(entries, now, ROW);
  const nextIndex = entries.findIndex(entry => !entry.isPassed);
  const sky: Record<SkyTone, string> = {
    night: palette.skyNight,
    twilight: palette.skyTwilight,
    day: palette.skyDay,
  };
  const bandLeft = BAND_X - BAND_W / 2;

  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderRadius: radius.card,
        paddingVertical: spacing.sm,
        paddingRight: spacing.lg,
      }}>
      <View style={{height: layout.height}}>
        {/* Bant ve halka süs: ekran okuyucu yalnızca vakit satırlarını okur. */}
        <View
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          pointerEvents="none"
          style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0}}>
          {/* Sıradaki vakit satırının zemini */}
          {nextIndex >= 0 && (
            <View
              style={{
                position: 'absolute',
                left: LABEL_LEFT - spacing.md,
                right: -spacing.sm,
                top: layout.rowCenters[nextIndex] - (ROW - spacing.sm) / 2,
                height: ROW - spacing.sm,
                borderRadius: radius.xl,
                backgroundColor: palette.accentSoft,
              }}
            />
          )}

          <View
            style={{
              position: 'absolute',
              left: bandLeft,
              top: 0,
              width: BAND_W,
              height: layout.height,
              borderRadius: BAND_W / 2,
              overflow: 'hidden',
            }}>
            {layout.segments.map(segment => (
              <View
                key={`${segment.tone}-${segment.top}`}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: segment.top,
                  height: segment.height,
                  backgroundColor: sky[segment.tone],
                }}
              />
            ))}
            {/* Geçen kısım soluk */}
            <View
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                height: layout.nowY,
                backgroundColor: palette.surface,
                opacity: 0.6,
              }}
            />
          </View>

          <View
            style={{
              position: 'absolute',
              left: BAND_X - RING / 2,
              top: layout.nowY - RING / 2,
              width: RING,
              height: RING,
              borderRadius: radius.full,
              borderWidth: 3,
              borderColor: palette.accent,
              backgroundColor: palette.surface,
            }}
          />
        </View>

        {entries.map((entry, index) => {
          const state = rowState(entry, index === nextIndex ? entry.key : null);
          return (
            <View
              key={entry.key}
              accessible
              accessibilityLabel={rowLabel(entry, state)}
              style={{
                position: 'absolute',
                left: LABEL_LEFT,
                right: 0,
                top: layout.rowCenters[index] - ROW / 2,
                height: ROW,
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              <Text variant="headline" tone={ROW_TONE[state].name}>
                {PRAYER_LABELS[entry.key]}
              </Text>
              <View style={{flex: 1}} />
              <Text variant="time" tone={ROW_TONE[state].time}>
                {formatTime(entry.time)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
