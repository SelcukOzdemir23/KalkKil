import React from 'react';
import {Pressable, View} from 'react-native';

import {District} from '../../data/districts';
import {DistrictSuggestion} from '../../domain/district-locate';
import {DISTRICT_MESSAGES, displayName} from '../../i18n/tr';
import {useTheme} from '../../theme/ThemeProvider';
import {Divider} from '../../ui/Divider';
import {Text} from '../../ui/Text';

const MIN_TOUCH = 48;

const HINTS: Record<NonNullable<DistrictSuggestion['reason']>, string> = {
  border: DISTRICT_MESSAGES.uncertainBorder,
  'approximate-permission': DISTRICT_MESSAGES.uncertainApproximate,
  outside: DISTRICT_MESSAGES.uncertainOutside,
};

const sameDistrict = (a: District | null, b: District) =>
  a !== null && a.province === b.province && a.name === b.name;

/**
 * Emin olunamayan öneri: neden emin olunmadığı ve tek dokunuşla seçilen
 * aday ilçeler (FR-003). Eminken hiçbir şey çizmez.
 */
export function DistrictCandidates({
  suggestion,
  selected,
  onChoose,
}: {
  suggestion: DistrictSuggestion | null;
  selected: District | null;
  onChoose: (district: District) => void;
}) {
  const {spacing} = useTheme();

  if (!suggestion || suggestion.certain || suggestion.reason === null) {
    return null;
  }

  return (
    <View style={{marginTop: spacing.md}}>
      <Text variant="label" tone="accent">
        {DISTRICT_MESSAGES.uncertain}
      </Text>
      <Text variant="caption" tone="muted" style={{marginTop: spacing.xs}}>
        {HINTS[suggestion.reason]}
      </Text>
      <View style={{marginTop: spacing.sm}}>
        <Divider />
        {suggestion.candidates.map(district => {
          const active = sameDistrict(selected, district);
          return (
            <View key={`${district.province}/${district.name}`}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{selected: active}}
                onPress={() => onChoose(district)}
                style={({pressed}) => ({
                  minHeight: MIN_TOUCH,
                  justifyContent: 'center',
                  opacity: pressed ? 0.6 : 1,
                })}>
                <Text variant="body" tone={active ? 'accent' : 'primary'}>
                  {district.name === district.province
                    ? `${displayName(district.province)} · ${DISTRICT_MESSAGES.provinceCentre}`
                    : `${displayName(district.name)}, ${displayName(district.province)}`}
                </Text>
              </Pressable>
              <Divider />
            </View>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Diyanet'in ayrı vakit yayımlamadığı ilçede vakitlerin nereden geldiği
 * (FR-005). Yayımlanan ilçelerde hiçbir şey çizmez.
 */
export function CalculatedNote({district}: {district: District | null | undefined}) {
  const {spacing} = useTheme();
  if (!district?.approximate) {
    return null;
  }
  return (
    <Text variant="caption" tone="muted" style={{marginTop: spacing.xs}}>
      {DISTRICT_MESSAGES.calculatedNote}
    </Text>
  );
}

/**
 * Yolculuk şeridi (FR-004a): başka bir ilçede görünüldüğünde değişikliği
 * önerir. İlçeyi kendisi değiştirmez; "Değiştir" ve "Kapat" kullanıcınındır.
 */
export function TravelBanner({
  district,
  onChange,
  onDismiss,
}: {
  district: District;
  onChange: () => void;
  onDismiss: () => void;
}) {
  const {palette, spacing, radius} = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        marginTop: spacing.lg,
        borderWidth: 1,
        borderColor: palette.hairlineStrong,
        borderRadius: radius.md,
        paddingHorizontal: spacing.md,
        paddingTop: spacing.md,
      }}>
      <Text variant="body">{DISTRICT_MESSAGES.travelSeen(district)}</Text>
      <View style={{flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.lg}}>
        <Pressable
          accessibilityRole="button"
          onPress={onDismiss}
          style={({pressed}) => ({
            minHeight: MIN_TOUCH,
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}>
          <Text variant="label" tone="muted">
            {DISTRICT_MESSAGES.travelDismiss}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onChange}
          style={({pressed}) => ({
            minHeight: MIN_TOUCH,
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}>
          <Text variant="label" tone="accent">
            {DISTRICT_MESSAGES.travelChange}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
