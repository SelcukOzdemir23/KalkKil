import React, {useCallback, useState, ReactNode} from 'react';
import {View, ScrollView, Switch, ActivityIndicator} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppContext} from '../context/AppContext';
import {AlertModal, type AlertKind} from '../components/AlertModal';
import {Divider} from '../ui/Divider';
import {Glyph} from '../ui/Glyph';
import {Segmented} from '../ui/Segmented';
import {StatusScrim} from '../ui/StatusScrim';
import {Text} from '../ui/Text';
import {Touchable} from '../ui/Touchable';
import {useTheme} from '../theme/ThemeProvider';
import {touchTarget} from '../theme/tokens';
import {District} from '../data/districts';
import {DistrictSuggestion} from '../domain/district-locate';
import {
  ATTRIBUTION,
  COMMON,
  READINESS_MESSAGES,
  SETTINGS_MESSAGES as M,
  locationLabel,
} from '../i18n/tr';
import {CalculatedNote, DistrictCandidates} from '../features/location/DistrictCandidates';
import {detectDistrict, selectedDistrict} from '../services/location';
import {requestNotificationPermission} from '../services/notifications';
import {useReadiness} from '../hooks/useReadiness';
import {ReadinessScreen, summaryLine} from '../features/readiness/ReadinessScreen';
import {getAppVersion, setPanelEnabled} from '../services/widget';
import {
  saveLocation,
  setLocationPermissionGranted,
  getLocationLabel,
  getLocation,
  getPanelEnabled,
} from '../services/storage';

// ─── Yerel düzen parçaları ────────────────────────────────────

/** Başlık kartın üstünde, satırlar yüzey kartında (spec 006). */
function Section({title, children}: {title: string; children: ReactNode}) {
  const {palette, radius, spacing} = useTheme();

  return (
    <View style={{marginTop: spacing.xl}}>
      <Text
        variant="label"
        tone="muted"
        accessibilityRole="header"
        style={{marginBottom: spacing.sm, marginLeft: spacing.xs}}>
        {title}
      </Text>
      <View
        style={{
          backgroundColor: palette.surface,
          borderRadius: radius.card,
          paddingHorizontal: spacing.lg,
        }}>
        {children}
      </View>
    </View>
  );
}

/** Satırın tamamı dokunulabilir; anahtar yalnızca durumu gösterir. */
function SwitchRow({
  title,
  subtitle,
  value,
  onValueChange,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: () => void;
}) {
  const {palette, spacing} = useTheme();

  return (
    <Touchable
      onPress={onValueChange}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      accessibilityState={{checked: value}}
      contentStyle={({pressed}) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.lg - 2,
        opacity: pressed ? 0.6 : 1,
      })}>
      <View style={{flex: 1}}>
        <Text variant="body">{title}</Text>
        {subtitle && (
          <Text variant="caption" tone="muted" style={{marginTop: 2}}>
            {subtitle}
          </Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        importantForAccessibility="no"
        trackColor={{false: palette.hairline, true: palette.accentSoft}}
        thumbColor={value ? palette.accent : palette.inkSubtle}
      />
    </Touchable>
  );
}

function ActionRow({
  title,
  subtitle,
  onPress,
  busy,
}: {
  title: string;
  subtitle?: string;
  onPress: () => void;
  busy?: boolean;
}) {
  const {palette, spacing} = useTheme();

  return (
    <Touchable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      accessibilityState={{busy}}
      contentStyle={({pressed}) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.lg - 2,
        opacity: busy ? 0.5 : pressed ? 0.6 : 1,
      })}>
      <View style={{flex: 1}}>
        <Text variant="body">{title}</Text>
        {subtitle && (
          <Text variant="caption" tone="muted" style={{marginTop: 2}}>
            {subtitle}
          </Text>
        )}
      </View>
      {busy ? (
        <ActivityIndicator size="small" color={palette.accent} />
      ) : (
        <Glyph name="chevron" tone="muted" size={16} />
      )}
    </Touchable>
  );
}

function InfoRow({label, value}: {label: string; value: string}) {
  const {spacing} = useTheme();

  return (
    <View
      accessible
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
        paddingVertical: spacing.md,
      }}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="caption">{value}</Text>
    </View>
  );
}

// ─── Ekran ────────────────────────────────────────────────────

export function SettingsScreen() {
  const {
    notificationsEnabled,
    toggleNotifications,
    notificationTiming,
    setNotificationTiming,
    prayerMode,
    togglePrayerMode,
    requestRefresh,
  } = useAppContext();

  const {palette, spacing, radius} = useTheme();
  const insets = useSafeAreaInsets();
  const [locationLoading, setLocationLoading] = useState(false);
  const readiness = useReadiness();
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [panel, setPanel] = useState(getPanelEnabled);
  const togglePanel = useCallback(() => {
    setPanel(!panel);
    setPanelEnabled(!panel);
  }, [panel]);
  const currentLabel = getLocationLabel();
  const savedLocation = getLocation();
  const current = selectedDistrict();
  /** Yenile'nin emin olamadığı öneri; adaylar konum bölümünde gösterilir. */
  const [suggestion, setSuggestion] = useState<DistrictSuggestion | null>(null);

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

  const applyDistrict = useCallback(
    (district: District) => {
      saveLocation(
        district.latitude,
        district.longitude,
        district.province,
        district.name,
      );
      setLocationPermissionGranted(true);
      requestRefresh();
    },
    [requestRefresh],
  );

  const handleRefreshLocation = useCallback(async () => {
    setLocationLoading(true);
    setSuggestion(null);
    // Her zaman yeni konum: önbellekteki eski konum kullanılmaz (FR-004).
    const result = await detectDistrict({fresh: true});
    if (result.success) {
      const district = result.suggestion.district;
      applyDistrict(district);
      if (result.suggestion.certain) {
        showAlert(M.locationUpdated, M.locationUpdatedBody(locationLabel(district)), 'success');
      } else {
        setSuggestion(result.suggestion);
      }
    } else {
      showAlert(M.locationFailed, result.error, 'warning');
    }
    setLocationLoading(false);
  }, [applyDistrict, showAlert]);

  const handleToggleNotifications = useCallback(async () => {
    if (!notificationsEnabled) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        showAlert(M.permissionNeeded, M.permissionNeededBody, 'warning');
        return;
      }
    }
    toggleNotifications();
  }, [notificationsEnabled, showAlert, toggleNotifications]);

  return (
    <View style={{flex: 1, backgroundColor: palette.background}}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.lg,
          paddingBottom: spacing.xxl,
          paddingHorizontal: spacing.lg,
        }}
        showsVerticalScrollIndicator={false}>
        <Text variant="title" accessibilityRole="header" style={{marginLeft: spacing.xs}}>
          {M.title}
        </Text>

        <Section title={M.sectionLocation}>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: spacing.md,
              paddingVertical: spacing.lg - 2,
            }}>
            <View style={{flex: 1, minWidth: 180}}>
              <Text variant="body">{currentLabel}</Text>
              <Text variant="caption" tone="muted" style={{marginTop: 2}}>
                {savedLocation ? M.locationActive : COMMON.noLocation}
              </Text>
              <CalculatedNote district={current} />
            </View>

            <Touchable
              onPress={handleRefreshLocation}
              disabled={locationLoading}
              accessibilityRole="button"
              accessibilityLabel={M.refresh}
              accessibilityState={{busy: locationLoading}}
              contentStyle={({pressed}) => ({
                minHeight: touchTarget,
                justifyContent: 'center',
                borderRadius: radius.full,
                backgroundColor: palette.accentSoft,
                paddingHorizontal: spacing.lg,
                opacity: locationLoading ? 0.5 : pressed ? 0.6 : 1,
              })}>
              {locationLoading ? (
                <ActivityIndicator size="small" color={palette.accent} />
              ) : (
                <Text variant="label" tone="accent">
                  {M.refresh}
                </Text>
              )}
            </Touchable>
          </View>
          <DistrictCandidates
            suggestion={suggestion}
            selected={current ?? null}
            onChoose={applyDistrict}
          />
        </Section>

        <Section title={M.sectionNotifications}>
          <SwitchRow
            title={M.notifications}
            subtitle={M.notificationsHint}
            value={notificationsEnabled}
            onValueChange={handleToggleNotifications}
          />

          {notificationsEnabled && (
            <>
              <Divider />
              <View style={{paddingVertical: spacing.lg - 2}}>
                <Text variant="caption" tone="muted" style={{marginBottom: spacing.md}}>
                  {M.leadQuestion}
                </Text>
                <Segmented
                  options={M.leadOptions}
                  value={notificationTiming}
                  onChange={setNotificationTiming}
                  accessibilityLabel={M.leadQuestion}
                />
              </View>
            </>
          )}

          <Divider />
          <SwitchRow
            title={M.panel}
            subtitle={M.panelHint}
            value={panel}
            onValueChange={togglePanel}
          />

          <Divider />
          <ActionRow
            title={READINESS_MESSAGES.settingsRow}
            subtitle={
              !notificationsEnabled
                ? READINESS_MESSAGES.disabledTitle
                : readiness.summary
                ? summaryLine(readiness.summary)
                : undefined
            }
            onPress={() => setReadinessOpen(true)}
          />

          {notificationsEnabled && (
            <>
              <Divider />
              <SwitchRow
                title={M.prayerMode}
                subtitle={M.prayerModeHint}
                value={prayerMode}
                onValueChange={togglePrayerMode}
              />
            </>
          )}
        </Section>

        <Section title={M.sectionAbout}>
          <InfoRow label={M.version} value={getAppVersion()} />
          <Divider />
          <InfoRow label={M.method} value={M.methodValue} />
          <Divider />
          <InfoRow label={ATTRIBUTION.mapDataLabel} value={ATTRIBUTION.mapDataValue} />
        </Section>

        <Text
          variant="label"
          tone="muted"
          style={{textAlign: 'center', marginTop: spacing.xxxl}}>
          {COMMON.footer}
        </Text>
      </ScrollView>
      <StatusScrim />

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
