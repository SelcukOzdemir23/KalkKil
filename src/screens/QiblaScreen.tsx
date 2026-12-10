import React, {useState, useEffect, useRef} from 'react';
import {
  AppState,
  View,
  Animated,
  Vibration,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  calculateQiblaBearing,
  bearingToCardinalName,
  CompassReliability,
} from '../domain/qibla';
import {A11Y_MESSAGES, QIBLA_MESSAGES} from '../i18n/tr';
import {isCompassAvailable, subscribeHeading} from '../services/compass';
import {getLocation, getLocationLabel} from '../services/storage';
import {useTheme} from '../theme/ThemeProvider';
import {EmptyState} from '../ui/EmptyState';
import {Text} from '../ui/Text';

/** Hizalanma toleransı (derece). */
const ALIGN_TOLERANCE = 5;
/** Kadranın en büyük çapı (dp). */
const MAX_DIAL = 288;
const SIDE_PADDING = 22;

/** -180…180: pozitif sağa, negatif sola dönülecek açı. */
function signedTurn(target: number, heading: number): number {
  const d = (((target - heading) % 360) + 360) % 360;
  return d > 180 ? d - 360 : d;
}

/**
 * Kıble pusulası.
 *
 * Kadran ve kardinal harfler cihaz yönünün tersine döner (kuzey hep kuzeyde
 * kalsın), iğne ise kıble yönünü gösterir. Yön eğim telafili ve gerçek
 * kuzeye göredir (src/domain/qibla.ts); pusula güvenilmezken hizalanma ve
 * titreşim kapalı, yerine kalibrasyon ipucu görünür.
 *
 * Kadran sensör okumasıyla doğrudan döner; yay animasyonu yok (FR-012):
 * hareket azaltılmış olsun olmasın iğne gecikmeden gerçek yönü gösterir.
 */
export function QiblaScreen() {
  const {palette, spacing} = useTheme();
  const insets = useSafeAreaInsets();
  const {width, height} = useWindowDimensions();
  const [sensorAvailable, setSensorAvailable] = useState<boolean | null>(null);
  const [isAligned, setIsAligned] = useState(false);
  const [reliability, setReliability] = useState<CompassReliability>('reliable');
  /** Ekran okuyucu için 5°'ye yuvarlanmış dönüş; her okumada yeniden çizilmesin. */
  const [turn, setTurn] = useState<number | null>(null);

  const compassRotation = useRef(new Animated.Value(0)).current;
  const lastVibrationRef = useRef(0);
  // Sekmeler bağlı kalır: pusula yalnızca Kıble açıkken ve uygulama öndeyken
  // dinlenir, yoksa başka ekrandayken de titreşir.
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', state =>
      setForeground(state === 'active'),
    );
    return () => sub.remove();
  }, []);
  const listening = focused && foreground;

  const landscape = width > height;
  const usableW = width - insets.left - insets.right - SIDE_PADDING * 2;
  const usableH = height - insets.top - insets.bottom - 160;
  const dial = Math.max(
    160,
    Math.min(MAX_DIAL, landscape ? Math.min(usableW / 2, usableH) : usableW),
  );
  const R = dial / 2;

  const savedLocation = getLocation();
  const latitude = savedLocation?.latitude;
  const longitude = savedLocation?.longitude;
  const qiblaBearing =
    latitude !== undefined && longitude !== undefined
      ? calculateQiblaBearing(latitude, longitude)
      : 0;

  useEffect(() => {
    let cancelled = false;
    isCompassAvailable()
      .then(available => {
        if (!cancelled) {
          setSensorAvailable(available);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSensorAvailable(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (
      !listening ||
      !sensorAvailable ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return;
    }

    const unsubscribe = subscribeHeading(latitude, longitude, reading => {
      setReliability(reading.reliability);
      if (reading.trueHeading === null) {
        setIsAligned(false);
        setTurn(null);
        return;
      }
      const heading = reading.trueHeading;
      compassRotation.setValue(-heading);

      const offset = signedTurn(qiblaBearing, heading);
      const aligned =
        reading.reliability === 'reliable' && Math.abs(offset) < ALIGN_TOLERANCE;
      setIsAligned(aligned);
      setTurn(
        reading.reliability === 'reliable' && !aligned ? Math.round(offset / 5) * 5 : null,
      );

      if (aligned) {
        const now = Date.now();
        if (now - lastVibrationRef.current > 1500) {
          lastVibrationRef.current = now;
          Vibration.vibrate(80);
        }
      }
    });

    return () => {
      unsubscribe();
      setIsAligned(false);
    };
  }, [listening, qiblaBearing, compassRotation, sensorAvailable, latitude, longitude]);

  if (latitude === undefined || longitude === undefined) {
    return (
      <EmptyState
        glyph="qibla"
        title={QIBLA_MESSAGES.locationNeededTitle}
        body={QIBLA_MESSAGES.locationNeededBody}
      />
    );
  }

  if (sensorAvailable === false) {
    return (
      <EmptyState
        glyph="qibla"
        title={QIBLA_MESSAGES.noSensorTitle}
        body={`${QIBLA_MESSAGES.noSensorBody}\n\n${Math.round(qiblaBearing)}° · ${bearingToCardinalName(qiblaBearing)}`}
      />
    );
  }

  const hint = isAligned
    ? QIBLA_MESSAGES.aligned
    : reliability === 'unreliable'
      ? QIBLA_MESSAGES.calibrate
      : reliability === 'tooSteep'
        ? QIBLA_MESSAGES.holdFlatter
        : QIBLA_MESSAGES.turnSlowly;
  const hintTone = isAligned ? 'success' : reliability === 'unreliable' ? 'accent' : 'muted';

  // Güvenilmez yönde iğne soluk: kesin bir yön gösteriyormuş gibi durmasın.
  const needleColor = isAligned
    ? palette.success
    : reliability === 'unreliable'
      ? palette.inkMuted
      : palette.accent;
  // Harfler kadranla birlikte döner ama dik kalmalı: ters yönde çeviriyoruz.
  const upright = compassRotation.interpolate({
    inputRange: [-360, 0],
    outputRange: ['360deg', '0deg'],
  });

  const cardinals = [0, 90, 180, 270].map((deg, i) => ({
    deg,
    label: QIBLA_MESSAGES.cardinals[i],
    tone: deg === 0 ? ('accent' as const) : ('muted' as const),
    size: deg === 0 ? 15 : 12,
  }));

  const dialView = (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{width: dial, height: dial}}>
      {/* Sabit halka */}
      <View
        style={{
          position: 'absolute',
          width: dial,
          height: dial,
          borderRadius: R,
          borderWidth: 1,
          borderColor: isAligned ? palette.success : palette.hairlineStrong,
        }}
      />

      {/* Dönen kadran: çentikler + kardinal harfler + iğne */}
      <Animated.View
        style={{
          width: dial,
          height: dial,
          transform: [
            {
              rotate: compassRotation.interpolate({
                inputRange: [0, 360],
                outputRange: ['0deg', '360deg'],
              }),
            },
          ],
        }}>
        {/* Çentikler: her 15°, kardinal noktalarda uzun */}
        {Array.from({length: 24}).map((_, i) => (
          <View
            key={`tick-${i}`}
            style={{
              position: 'absolute',
              left: R - 0.5,
              top: 8,
              width: i % 6 === 0 ? 1.5 : 1,
              height: i % 6 === 0 ? 13 : 7,
              backgroundColor: i % 6 === 0 ? palette.inkMuted : palette.hairlineStrong,
              transformOrigin: `0px ${R - 8}px`,
              transform: [{rotate: `${i * 15}deg`}],
            }}
          />
        ))}

        {cardinals.map(cardinal => {
          const rad = ((cardinal.deg - 90) * Math.PI) / 180;
          const dist = R - 42;
          return (
            <Animated.View
              key={cardinal.label}
              style={{
                position: 'absolute',
                left: R + Math.cos(rad) * dist - 14,
                top: R + Math.sin(rad) * dist - 14,
                width: 28,
                height: 28,
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{rotate: upright}],
              }}>
              <Text
                variant="label"
                tone={cardinal.tone}
                maxFontSizeMultiplier={1}
                style={{fontSize: cardinal.size, letterSpacing: 0}}>
                {cardinal.label}
              </Text>
            </Animated.View>
          );
        })}

        {/* Kıble iğnesi — kendi çerçevesinde kıble açısı kadar döner */}
        <View
          style={{
            position: 'absolute',
            width: dial,
            height: dial,
            transform: [{rotate: `${qiblaBearing}deg`}],
          }}>
          {/* İğne kadranın kenarına kadar uzanır; uçta küçük bir kare. */}
          <View
            style={{
              position: 'absolute',
              left: R - 1.25,
              top: 14,
              width: 2.5,
              height: R - 14,
              backgroundColor: needleColor,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: R - 4,
              top: 10,
              width: 8,
              height: 8,
              backgroundColor: needleColor,
            }}
          />
        </View>
      </Animated.View>

      {/* Merkez */}
      <View
        style={{
          position: 'absolute',
          left: R - 4,
          top: R - 4,
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: palette.ink,
        }}
      />
    </View>
  );

  const reading = (
    <View
      style={{
        alignItems: 'center',
        marginTop: landscape ? 0 : spacing.xxl,
        flex: landscape ? 1 : undefined,
      }}>
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={A11Y_MESSAGES.qiblaReading(qiblaBearing, turn)}
        style={{alignItems: 'center'}}>
        <Text variant="measure">{Math.round(qiblaBearing)}°</Text>
        <Text variant="label" tone="accent" style={{marginTop: spacing.md}}>
          {bearingToCardinalName(qiblaBearing)}
        </Text>
      </View>
      {reliability === 'unreliable' ? (
        <Text variant="label" tone="accent" style={{marginTop: spacing.md}}>
          {QIBLA_MESSAGES.unreliable}
        </Text>
      ) : null}
      <Text
        variant="caption"
        tone={hintTone}
        accessibilityLiveRegion="polite"
        style={{marginTop: spacing.md, textAlign: 'center', maxWidth: 320}}>
        {hint}
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={{flex: 1, backgroundColor: palette.background}}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + spacing.lg,
        paddingBottom: insets.bottom + spacing.xxl,
        paddingLeft: insets.left + SIDE_PADDING,
        paddingRight: insets.right + SIDE_PADDING,
      }}
      showsVerticalScrollIndicator={false}>
      <View>
        <Text variant="title" accessibilityRole="header">
          {QIBLA_MESSAGES.title}
        </Text>
        <Text variant="caption" tone="muted" style={{marginTop: spacing.xs}}>
          {getLocationLabel()}
        </Text>
      </View>

      <View
        style={{
          flex: 1,
          flexDirection: landscape ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: landscape ? spacing.xxl : 0,
          marginTop: spacing.lg,
        }}>
        {dialView}
        {reading}
      </View>
    </ScrollView>
  );
}
