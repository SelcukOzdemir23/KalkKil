import React, {useEffect, useRef, useState, useCallback} from 'react';
import {View, ScrollView, ActivityIndicator, AppState} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {useAppContext} from '../context/AppContext';
import {usePrayerTimes} from '../hooks/usePrayerTimes';
import {useCountdown} from '../hooks/useCountdown';
import {AlertModal, type AlertKind} from '../components/AlertModal';
import {EmptyState} from '../ui/EmptyState';
import {DayTimeline} from '../features/prayer-times/DayTimeline';
import {NextPrayerHero} from '../features/prayer-times/NextPrayerHero';
import {findActiveKerahat, isSameDay} from '../domain/prayer';
import {COMMON, HOME_MESSAGES, KERAHAT_LABELS, PRAYER_LABELS} from '../i18n/tr';
import {useTheme} from '../theme/ThemeProvider';
import {Text} from '../ui/Text';
import {useReadiness} from '../hooks/useReadiness';
import {shouldShowHomeNotice} from '../domain/readiness';
import {ReadinessNotice} from '../features/readiness/ReadinessNotice';
import {ReadinessScreen} from '../features/readiness/ReadinessScreen';
import {getNoticeDismissedAt, setNoticeDismissedAt} from '../services/storage';
import {
  schedulePrayerNotifications,
  cancelAllNotifications,
  checkNotificationPermission,
} from '../services/notifications';
import {syncWidget} from '../services/widget';
import {
  getLocation,
  getLocationLabel,
  getPrayerMode,
  saveLocation,
  setTravelDismissed,
} from '../services/storage';
import {District} from '../data/districts';
import {
  CalculatedNote,
  TravelBanner,
} from '../features/location/DistrictCandidates';
import {
  checkTravel,
  selectedDistrict,
  travelDismissKey,
} from '../services/location';

export function HomeScreen() {
  const {
    notificationsEnabled,
    kerahatWindows,
    notificationTiming,
    prayerNotifications,
    requestRefresh,
    refreshKey,
  } = useAppContext();
  const insets = useSafeAreaInsets();
  // Sekme adları App.tsx'te tanımlı; boş durumdan Ayarlar'a yönlendirmek için.
  const navigation = useNavigation<BottomTabNavigationProp<Record<string, undefined>>>();
  const {palette, spacing} = useTheme();
  const {entries, nextPrayer, dailyTimes, isLoading, error} = usePrayerTimes();
  const {countdown} = useCountdown(nextPrayer ? nextPrayer.time : null);
  const prevNextPrayerName = useRef<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [locationInfo, setLocationInfo] = useState<string | null>(null);
  /** Kullanıcı başka bir ilçede görünüyorsa o ilçe (FR-004a). */
  const [travel, setTravel] = useState<District | null>(null);
  const readiness = useReadiness();
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [noticeDismissedAt, setNoticeDismissed] = useState(getNoticeDismissedAt);
  const showNotice =
    readiness.items !== null &&
    shouldShowHomeNotice(readiness.items, notificationsEnabled, noticeDismissedAt, Date.now());
  const dismissNotice = useCallback(() => {
    const at = Date.now();
    setNoticeDismissedAt(at);
    setNoticeDismissed(at);
  }, []);
  const [current, setCurrent] = useState<District | undefined>(selectedDistrict);
  const [alertState, setAlertState] = useState<{
    visible: boolean;
    title: string;
    message: string;
    kind: AlertKind;
  }>({visible: false, title: '', message: '', kind: 'info'});

  const showAlert = useCallback((title: string, message: string, kind: AlertKind) => {
    setAlertState({visible: true, title, message, kind});
  }, []);

  const hideAlert = useCallback(() => {
    setAlertState(prev => ({...prev, visible: false}));
  }, []);

  // Konum onboarding'de seçilir; burada yalnızca okunur. Bildirim izni de
  // onboarding'de bir kez istenir — her açılışta tekrar sormak, izni reddetmiş
  // kullanıcıya ana ekranda sürekli diyalog göstermek demek.
  // Ayarlar'da ilçe değişince (refreshKey) üst satır ve not da güncellenir.
  useEffect(() => {
    const cached = getLocation();
    if (cached) {
      setLocationInfo(getLocationLabel());
    }
    setCurrent(selectedDistrict());
    setLocationLoading(false);
  }, [refreshKey]);

  // Yolculuk kontrolü: açılışta ve uygulama öne gelince. İzin istemez,
  // ekranı bekletmez; sonuç yoksa hiçbir şey görünmez.
  useEffect(() => {
    let alive = true;
    const run = () => {
      checkTravel().then(found => {
        if (alive && found) {
          setTravel(found);
        }
      });
    };
    run();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        run();
      }
    });
    return () => {
      alive = false;
      subscription.remove();
    };
  }, []);

  const acceptTravel = useCallback(() => {
    if (!travel) {
      return;
    }
    saveLocation(travel.latitude, travel.longitude, travel.province, travel.name);
    setLocationInfo(getLocationLabel());
    setCurrent(travel);
    setTravel(null);
    requestRefresh();
  }, [travel, requestRefresh]);

  const dismissTravel = useCallback(() => {
    if (travel) {
      setTravelDismissed(travelDismissKey(travel));
    }
    setTravel(null);
  }, [travel]);

  // Vakit değişince kullanıcıyı uygulama içinde de uyar.
  useEffect(() => {
    if (!nextPrayer) {
      return;
    }
    if (
      prevNextPrayerName.current !== null &&
      prevNextPrayerName.current !== nextPrayer.key
    ) {
      const timeStr = `${nextPrayer.time.getHours().toString().padStart(2, '0')}:${nextPrayer.time.getMinutes().toString().padStart(2, '0')}`;
      const prayerLabel = PRAYER_LABELS[nextPrayer.key];

      if (getPrayerMode()) {
        if (dailyTimes) {
          schedulePrayerNotifications(dailyTimes, 15);
        }
        showAlert(
          HOME_MESSAGES.prayerStarted(prayerLabel),
          HOME_MESSAGES.prayerModeBody(prayerLabel, timeStr),
          'info',
        );
      } else {
        showAlert(
          HOME_MESSAGES.prayerStarted(prayerLabel),
          HOME_MESSAGES.prayerStartedBody(prayerLabel, timeStr),
          'info',
        );
      }
    }
    prevNextPrayerName.current = nextPrayer.key;
  }, [nextPrayer, showAlert, dailyTimes]);

  // Widget tek seferde 7 günlük plan alır ve geri sayımı kendi çizer.
  // Bu yüzden saniye başı değil, gün/konum değişince senkronlanır.
  useEffect(() => {
    if (dailyTimes) {
      syncWidget(dailyTimes);
    }
  }, [dailyTimes]);

  useEffect(() => {
    let cancelled = false;

    const updateNotifications = async () => {
      if (dailyTimes && notificationsEnabled) {
        // Burada izin **istenmez**; yalnızca durum okunur.
        const granted = await checkNotificationPermission();
        if (!cancelled && granted) {
          await schedulePrayerNotifications(dailyTimes);
        }
      } else if (!notificationsEnabled) {
        await cancelAllNotifications();
      }
    };

    updateNotifications();
    return () => {
      cancelled = true;
    };
  }, [dailyTimes, notificationsEnabled, notificationTiming, prayerNotifications]);

  const now = new Date();
  const activeKerahat = findActiveKerahat(kerahatWindows, now);
  const dateStr = now.toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  if (!isLoading && entries.length === 0) {
    return (
      <EmptyState
        title={HOME_MESSAGES.emptyTitle}
        body={HOME_MESSAGES.emptyBody}
        actionLabel={HOME_MESSAGES.emptyAction}
        onAction={() => navigation.navigate('Ayarlar')}
      />
    );
  }

  if (locationLoading || isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <ActivityIndicator color={palette.accent} />
        <Text variant="caption" tone="muted" style={{marginTop: spacing.lg}}>
          {HOME_MESSAGES.loading}
        </Text>
      </View>
    );
  }

  return (
    <View style={{flex: 1, backgroundColor: palette.background}}>
      <ScrollView
        style={{flex: 1}}
        contentContainerStyle={{
          paddingTop: insets.top + spacing.lg,
          paddingBottom: spacing.xxl,
          paddingHorizontal: 22,
        }}
        showsVerticalScrollIndicator={false}>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: spacing.md,
          }}>
          {/* Ölçü aletinin üst hattı: solda yer, sağda tarih. Selamlama yok —
              "İyi günler" her açlışta aynı, bilgi taşımıyor. */}
          <Text variant="label" tone="muted" style={{flexShrink: 1}}>
            {locationInfo ?? COMMON.noLocation}
          </Text>
          <Text variant="label" tone="muted">
            {dateStr}
          </Text>
        </View>

        <View
          style={{
            height: 1,
            marginTop: spacing.md,
            backgroundColor: palette.hairlineStrong,
          }}
        />

        <CalculatedNote district={current} />

        {travel ? (
          <TravelBanner
            district={travel}
            onChange={acceptTravel}
            onDismiss={dismissTravel}
          />
        ) : null}

        {showNotice && !travel ? (
          <ReadinessNotice onOpen={() => setReadinessOpen(true)} onDismiss={dismissNotice} />
        ) : null}

        {error ? (
          <Text variant="caption" tone="accent" style={{marginTop: spacing.lg}}>
            {error}
          </Text>
        ) : null}

        <View style={{marginTop: spacing.xxl}}>
          <NextPrayerHero nextPrayer={nextPrayer} countdown={countdown} />
        </View>

        <View style={{marginTop: spacing.xxl}}>
          {!isSameDay(now, dailyTimes ? dailyTimes.fajr : now) && (
            <Text variant="label" tone="accent" style={{marginBottom: spacing.md}}>
              {HOME_MESSAGES.tomorrow}
            </Text>
          )}
          <DayTimeline
            entries={entries}
            kerahatWindows={kerahatWindows}
            now={now}
          />
        </View>

        {activeKerahat && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              marginTop: spacing.lg,
            }}>
            <View
              style={{
                width: 5,
                height: 5,
                borderRadius: 99,
                backgroundColor: palette.accent,
              }}
            />
            <Text variant="caption" tone="accent">
              {HOME_MESSAGES.kerahat(KERAHAT_LABELS[activeKerahat.reason])}
            </Text>
          </View>
        )}
      </ScrollView>

      <AlertModal
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        kind={alertState.kind}
        onClose={hideAlert}
      />

      <ReadinessScreen
        visible={readinessOpen}
        onClose={() => {
          setReadinessOpen(false);
          readiness.refresh();
        }}
      />
    </View>
  );
}
