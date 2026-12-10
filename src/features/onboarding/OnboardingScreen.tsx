import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {View, TextInput, ScrollView, Switch, ActivityIndicator} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {District} from '../../data/districts';
import {searchDistrictsWithAliases} from '../../domain/district-search';
import {
  buildEntries,
  calculateDailyTimes,
  findNextEntry,
} from '../../domain/prayer';
import {DistrictSuggestion} from '../../domain/district-locate';
import {
  COMMON,
  DISTRICT_MESSAGES,
  ONBOARDING_MESSAGES,
  ONBOARDING_TEXT as T,
  PERMISSION_MESSAGES,
  PRAYER_LABELS,
  displayName,
  locationLabel,
} from '../../i18n/tr';
import {detectDistrict} from '../../services/location';
import {requestNotificationPermission} from '../../services/notifications';
import {
  saveLocation,
  setOnboardingCompleted,
  setLocationPermissionGranted,
} from '../../services/storage';
import {useTheme} from '../../theme/ThemeProvider';
import {Button} from '../../ui/Button';
import {Divider} from '../../ui/Divider';
import {Glyph} from '../../ui/Glyph';
import {Text} from '../../ui/Text';
import {Touchable} from '../../ui/Touchable';
import {touchTarget} from '../../theme/tokens';
import {ROW_TONE, rowLabel, rowState} from '../prayer-times/rowState';
import {CalculatedNote, DistrictCandidates} from '../location/DistrictCandidates';

interface OnboardingScreenProps {
  onFinish: () => void;
}

type Phase = 'detecting' | 'ready' | 'browsing';

/**
 * Tek ekranlık ilk açılış.
 *
 * Önceki sürüm üç adımlıydı (karşılama → ilçe → bildirim) ve her adımda
 * "Devam" istiyordu; ilk açılış için gereğinden yavaştı. Şimdi GPS kendiliğinden
 * denenir, ilçe bulunursa doğrudan seçili gelir ve tek dokunuşla başlanır.
 *
 * İki yerde bekleme yok: GPS'i beklemek zorunlu değil (kullanıcı hemen kendi
 * seçebilir) ve bildirim izni "Başla"yı bloklamaz.
 *
 * Konum burada seçilir; ana ekran artık GPS izni istemez.
 */
export function OnboardingScreen({onFinish}: OnboardingScreenProps) {
  const {palette, spacing} = useTheme();
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<Phase>('detecting');
  const [selected, setSelected] = useState<District | null>(null);
  const [query, setQuery] = useState('');
  const [notifications, setNotifications] = useState(true);
  const [starting, setStarting] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  /** Konumdan gelen öneri; emin değilken adaylar burada. */
  const [suggestion, setSuggestion] = useState<DistrictSuggestion | null>(null);
  /** Kullanıcı elle seçime geçtiyse GPS sonucu artık uygulanmaz. */
  const userChose = useRef(false);

  const results = searchDistrictsWithAliases(query, 12);

  /** Seçilen ilçenin bugünkü vakitleri — onboarding'in "kanıt" bölümü. */
  const entries = useMemo(() => {
    if (!selected) {
      return null;
    }
    const now = new Date();
    return buildEntries(
      calculateDailyTimes(selected.latitude, selected.longitude, now),
      now,
    );
  }, [selected]);

  const nextPrayer = entries ? findNextEntry(entries) : null;

  const choose = useCallback((district: District) => {
    userChose.current = true;
    saveLocation(
      district.latitude,
      district.longitude,
      district.province,
      district.name,
    );
    setLocationPermissionGranted(true);
    setSelected(district);
    setPhase('ready');
    setQuery('');
  }, []);

  // Açılışta izin isteyip en yakın ilçeyi kendiliğinden dene.
  useEffect(() => {
    let alive = true;

    detectDistrict().then(result => {
      if (!alive || userChose.current) {
        return;
      }
      if (result.success) {
        setSuggestion(result.suggestion);
        choose(result.suggestion.district);
      } else {
        setPhase('browsing');
        setNote(T.notFound);
      }
    });

    return () => {
      alive = false;
    };
  }, [choose]);

  /**
   * İzin isteğini bekleme.
   *
   * Önceki sürüm `await requestNotificationPermission()` yaptığı için sistem
   * diyaloğu kapanana kadar "Başla" dönüyordu; ikinci bir dokunuş gibi
   * hissediliyordu. İzin diyaloğu JS'ten bağımsız olarak ekranda kaldığı için
   * burada beklemek gereksiz: istek başlatılır, geçiş hemen yapılır.
   */
  const start = () => {
    setStarting(true);
    if (notifications) {
      requestNotificationPermission().catch(() => {});
    }
    setOnboardingCompleted();
    onFinish();
  };

  const searching = phase === 'browsing';

  return (
    <View style={{flex: 1, backgroundColor: palette.background}}>
      <ScrollView
        style={{flex: 1}}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + spacing.xxl,
          paddingBottom: spacing.lg,
          paddingHorizontal: 26,
        }}>
        <Text variant="label" tone="accent">
          {T.brand}
        </Text>
        <Text
          variant="title"
          accessibilityRole="header"
          style={{marginTop: spacing.md, maxWidth: 320}}>
          {T.question}
        </Text>
        {/* Konum diyaloğu açılışta hemen çıkar; neden istendiğini söyleyen cümle
            diyaloğun üstünde kalan bu alanda durur (FR-001). */}
        <Text variant="caption" tone="muted" style={{marginTop: spacing.sm}}>
          {phase === 'detecting' ? PERMISSION_MESSAGES.location : ONBOARDING_MESSAGES.intro}
        </Text>

        <Divider style={{marginTop: spacing.xl}} />

        <View style={{marginTop: spacing.lg}}>
          {phase === 'detecting' && (
            <View>
              <View
                accessible
                accessibilityLiveRegion="polite"
                style={{flexDirection: 'row', alignItems: 'center', gap: spacing.sm}}>
                <ActivityIndicator size="small" color={palette.accent} />
                <Text variant="body" tone="muted">
                  {T.detecting}
                </Text>
              </View>
              {/* GPS'i beklemek zorunlu değil: kullanıcı hemen kendisi seçebilir. */}
              <Touchable
                accessibilityRole="button"
                accessibilityLabel={T.chooseMyself}
                onPress={() => {
                  userChose.current = true;
                  setPhase('browsing');
                }}
                style={{marginTop: spacing.sm, alignSelf: 'flex-start'}}
                contentStyle={({pressed}) => ({opacity: pressed ? 0.6 : 1})}>
                <Text variant="label" tone="accent">
                  {T.chooseMyself}
                </Text>
              </Touchable>
            </View>
          )}

          {phase === 'ready' && selected && (
            <View>
              {/* Tek satır dilbilgisi: ad solda, eylem sağda. */}
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: spacing.sm,
                }}>
                <Text variant="headline" style={{flexShrink: 1}}>
                  {displayName(selected.name)}
                </Text>
                <Touchable
                  accessibilityRole="button"
                  accessibilityLabel={`${T.change}: ${locationLabel(selected)}`}
                  onPress={() => setPhase('browsing')}
                  contentStyle={({pressed}) => ({opacity: pressed ? 0.6 : 1})}>
                  <Text variant="label" tone="accent">
                    {T.change}
                  </Text>
                </Touchable>
              </View>
              <Text variant="caption" tone="muted" style={{marginTop: 2}}>
                {selected.name !== selected.province
                  ? displayName(selected.province)
                  : DISTRICT_MESSAGES.provinceCentre}
              </Text>
              <CalculatedNote district={selected} />
              <DistrictCandidates
                suggestion={suggestion}
                selected={selected}
                onChoose={choose}
              />
            </View>
          )}

          {/* Günün tamamı — seçim doğruysa vakitler de doğru. İlk ekranda
              boşluk yerine ürünün kendisi duruyor. Ana ekranla aynı satır kuralı. */}
          {phase === 'ready' && entries && (
            <View style={{marginTop: spacing.lg}}>
              <Divider />
              {entries.map(entry => {
                const state = rowState(entry, nextPrayer?.key);
                const tone = ROW_TONE[state];
                return (
                  <View key={entry.key}>
                    <View
                      accessible
                      accessibilityLabel={rowLabel(entry, state)}
                      style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        minHeight: 32,
                      }}>
                      <Text variant={state === 'next' ? 'headline' : 'body'} tone={tone.name}>
                        {PRAYER_LABELS[entry.key]}
                      </Text>
                      <Text variant="time" tone={tone.time}>
                        {formatClock(entry.time)}
                      </Text>
                    </View>
                    <Divider style={{marginTop: 8, marginBottom: 8}} />
                  </View>
                );
              })}

              <Text variant="label" tone="muted" style={{marginTop: spacing.lg}}>
                {COMMON.footer}
              </Text>
            </View>
          )}

          {searching && (
            <View>
              {note && (
                <Text
                  variant="caption"
                  tone="muted"
                  accessibilityLiveRegion="polite"
                  style={{marginBottom: spacing.sm}}>
                  {note}
                </Text>
              )}
              <View
                style={{flexDirection: 'row', alignItems: 'center', gap: spacing.sm}}>
                <Glyph name="locate" tone="accent" size={16} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={T.searchPlaceholder}
                  accessibilityLabel={T.searchPlaceholder}
                  placeholderTextColor={palette.inkSubtle}
                  autoCorrect={false}
                  autoFocus
                  style={{
                    flex: 1,
                    minHeight: touchTarget,
                    paddingVertical: spacing.sm,
                    borderBottomWidth: 1,
                    borderBottomColor: palette.hairlineStrong,
                    color: palette.ink,
                    fontSize: 16,
                  }}
                />
              </View>
              <View style={{marginTop: spacing.md}}>
                {results.map(district => (
                  <View key={`${district.province}-${district.name}`}>
                    <Touchable
                      accessibilityRole="button"
                      accessibilityLabel={locationLabel(district)}
                      onPress={() => {
                        // Elle seçimde konum önerisinin adayları artık geçersiz.
                        setSuggestion(null);
                        choose(district);
                      }}
                      contentStyle={({pressed}) => ({
                        paddingVertical: spacing.sm,
                        opacity: pressed ? 0.6 : 1,
                      })}>
                      <Text variant="body">{displayName(district.name)}</Text>
                      {district.name !== district.province && (
                        <Text variant="caption" tone="muted">
                          {displayName(district.province)}
                        </Text>
                      )}
                    </Touchable>
                    <Divider />
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Eylemler kaydırılmaz, ekranın altında sabit. Bildirim ayrı adım değil, tek satır. */}
      <View
        style={{
          paddingHorizontal: 26,
          paddingBottom: insets.bottom + spacing.lg,
          borderTopWidth: searching ? 0 : 1,
          borderTopColor: palette.hairline,
        }}>
        <Touchable
          accessibilityRole="switch"
          accessibilityLabel={T.notify}
          accessibilityHint={PERMISSION_MESSAGES.notifications}
          accessibilityState={{checked: notifications}}
          onPress={() => setNotifications(v => !v)}
          contentStyle={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            paddingVertical: spacing.sm,
          }}>
          <View style={{flex: 1}}>
            <Text variant="body">{T.notify}</Text>
            <Text variant="caption" tone="muted" style={{marginTop: 2}}>
              {PERMISSION_MESSAGES.notifications}
            </Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            importantForAccessibility="no"
            trackColor={{false: palette.hairline, true: palette.accentSoft}}
            thumbColor={notifications ? palette.accent : palette.inkSubtle}
          />
        </Touchable>

        <Button
          label={T.start}
          onPress={start}
          busy={starting}
          disabled={!selected || phase === 'detecting'}
          style={{marginTop: spacing.sm}}
        />
      </View>
    </View>
  );
}

/** SS:DD — onboarding'de tek bir saat gösterilir, tam saat biçimi yeter. */
function formatClock(date: Date): string {
  return (
    String(date.getHours()).padStart(2, '0') +
    ':' +
    String(date.getMinutes()).padStart(2, '0')
  );
}
