import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, AppState, Modal, ScrollView, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {useAppContext} from '../../context/AppContext';
import {ReadinessItem, ReadinessState, ReadinessSummary} from '../../domain/readiness';
import {READINESS_MESSAGES as M} from '../../i18n/tr';
import {useReadiness} from '../../hooks/useReadiness';
import {applyFix, deviceMaker, pendingTest, scheduleTest, sendTestNow} from '../../services/readiness';
import {useTheme} from '../../theme/ThemeProvider';
import {touchTarget} from '../../theme/tokens';
import {Button} from '../../ui/Button';
import {Divider} from '../../ui/Divider';
import {Glyph, GlyphName, GlyphTone} from '../../ui/Glyph';
import {Text} from '../../ui/Text';
import {Touchable} from '../../ui/Touchable';
import {formatTime} from '../../utils/format';

const STATE_GLYPH: Record<ReadinessState, {name: GlyphName; tone: GlyphTone}> = {
  ready: {name: 'success', tone: 'muted'},
  notReady: {name: 'warning', tone: 'accent'},
  check: {name: 'info', tone: 'accent'},
  notApplicable: {name: 'info', tone: 'muted'},
};

export function summaryLine(summary: ReadinessSummary): string {
  switch (summary.kind) {
    case 'ready':
      return M.summaryReady;
    case 'check':
      return M.summaryCheck;
    case 'notReady':
      return M.summaryNotReady(summary.count);
  }
}

function FixButton({label, onPress}: {label: string; onPress: () => void}) {
  const {palette, spacing, radius} = useTheme();
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      contentStyle={({pressed}) => ({
        minHeight: touchTarget,
        justifyContent: 'center',
        paddingHorizontal: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: palette.hairlineStrong,
        opacity: pressed ? 0.6 : 1,
      })}>
      <Text variant="label" tone="accent">
        {label}
      </Text>
    </Touchable>
  );
}

function ItemRow({item, onConfirmMaker}: {item: ReadinessItem; onConfirmMaker: () => void}) {
  const {spacing} = useTheme();
  const text = M.items[item.id];
  const glyph = STATE_GLYPH[item.state];
  const maker = deviceMaker();
  const steps = item.id === 'maker' && item.state === 'check' && maker !== 'other'
    ? M.makerSteps[maker]
    : null;

  return (
    <View style={{paddingVertical: spacing.lg - 2}}>
      <View
        accessible
        accessibilityLabel={M.a11yItem(text.title, M.state[item.state])}
        style={{flexDirection: 'row', alignItems: 'center', gap: spacing.md}}>
        <Glyph name={glyph.name} tone={glyph.tone} size={20} />
        <View style={{flex: 1}}>
          <Text variant="body">{text.title}</Text>
          <Text
            variant="caption"
            tone={item.state === 'ready' ? 'success' : 'muted'}
            style={{marginTop: 2}}>
            {item.state === 'ready' ? M.state.ready : text.reason}
          </Text>
        </View>
      </View>
      {steps && (
        <View style={{marginTop: spacing.sm, marginLeft: 20 + spacing.md, gap: spacing.xs}}>
          {steps.map((step, i) => (
            <Text key={step} variant="caption" tone="muted">
              {`${i + 1}. ${step}`}
            </Text>
          ))}
        </View>
      )}
      {item.fix && (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: spacing.sm,
            marginTop: spacing.sm,
            marginLeft: 20 + spacing.md,
          }}>
          <FixButton label={M.fix[item.fix]} onPress={() => applyFix(item.fix!)} />
          {item.id === 'maker' && <FixButton label={M.makerDone} onPress={onConfirmMaker} />}
        </View>
      )}
    </View>
  );
}

/** Zamanlı test: bekliyor mu, zamanı geçti mi (research Decision 6). */
function useScheduledTest() {
  const [test, setTest] = useState(() => pendingTest());

  useEffect(() => {
    if (!test || test.passed) {
      return;
    }
    const timer = setTimeout(() => setTest(pendingTest()), Math.max(0, test.at - Date.now()) + 500);
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        setTest(pendingTest());
      }
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [test]);

  const schedule = useCallback(async () => {
    const at = await scheduleTest();
    setTest({at, passed: false});
  }, []);

  return {test, schedule};
}

function TestBlock({items}: {items: ReadinessItem[]}) {
  const {spacing} = useTheme();
  const {test, schedule} = useScheduledTest();
  const permission = items.find(i => i.id === 'notifications');

  return (
    <View style={{marginTop: spacing.xxl}}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {M.testTitle}
      </Text>
      <Text variant="caption" tone="muted" style={{marginTop: spacing.xs}}>
        {M.testBody}
      </Text>
      {permission?.fix ? (
        <View style={{marginTop: spacing.md, gap: spacing.sm}}>
          <Text variant="body">{M.testNeedsPermission}</Text>
          <View style={{flexDirection: 'row'}}>
            <FixButton label={M.fix[permission.fix]} onPress={() => applyFix(permission.fix!)} />
          </View>
        </View>
      ) : (
        <>
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md}}>
            <Button label={M.testNow} variant="ghost" onPress={() => sendTestNow()} />
            <Button label={M.testLater} variant="ghost" onPress={schedule} />
          </View>
          {test && (
            <Text
              variant="caption"
              tone={test.passed ? 'muted' : 'accent'}
              accessibilityLiveRegion="polite"
              style={{marginTop: spacing.md}}>
              {test.passed
                ? M.testMissed(formatTime(new Date(test.at)))
                : M.testPending(formatTime(new Date(test.at)))}
            </Text>
          )}
        </>
      )}
    </View>
  );
}

function Content({onClose}: {onClose: () => void}) {
  const {palette, spacing} = useTheme();
  const insets = useSafeAreaInsets();
  const {notificationsEnabled, toggleNotifications} = useAppContext();
  const {items, summary, confirmMaker} = useReadiness();
  const visible = items?.filter(i => i.state !== 'notApplicable') ?? [];

  return (
    <View style={{flex: 1, backgroundColor: palette.background}}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xxl,
          paddingHorizontal: 22,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: spacing.md}}>
          <Text variant="title" accessibilityRole="header" style={{flex: 1}}>
            {M.title}
          </Text>
          <Touchable
            accessibilityRole="button"
            accessibilityLabel={M.close}
            onPress={onClose}
            contentStyle={({pressed}) => ({justifyContent: 'center', opacity: pressed ? 0.6 : 1})}>
            <Text variant="label" tone="accent">
              {M.close}
            </Text>
          </Touchable>
        </View>

        {!notificationsEnabled ? (
          <View style={{marginTop: spacing.xl, gap: spacing.md}}>
            <Text variant="headline">{M.disabledTitle}</Text>
            <Text variant="body" tone="muted">
              {M.disabledBody}
            </Text>
            <View style={{flexDirection: 'row'}}>
              <Button label={M.disabledAction} onPress={toggleNotifications} />
            </View>
          </View>
        ) : !items || !summary ? (
          <ActivityIndicator style={{marginTop: spacing.xl}} color={palette.accent} />
        ) : (
          <>
            <Text
              variant="body"
              tone={summary.kind === 'ready' ? 'success' : 'accent'}
              accessibilityLiveRegion="polite"
              style={{marginTop: spacing.md}}>
              {summaryLine(summary)}
            </Text>
            <View style={{marginTop: spacing.lg}}>
              <Divider />
              {visible.map(item => (
                <View key={item.id}>
                  <ItemRow item={item} onConfirmMaker={confirmMaker} />
                  <Divider />
                </View>
              ))}
            </View>
            <TestBlock items={items} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

/** Tam ekran hazırlık görünümü (spec 004, US2/US3). Yığın gezgini eklemez. */
export function ReadinessScreen({visible, onClose}: {visible: boolean; onClose: () => void}) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}>
      {visible && <Content onClose={onClose} />}
    </Modal>
  );
}
