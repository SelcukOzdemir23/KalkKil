import React, {useEffect, useState} from 'react';
import {StatusBar, View, ActivityIndicator} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {NavigationContainer} from '@react-navigation/native';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import {SafeAreaProvider, useSafeAreaInsets} from 'react-native-safe-area-context';
import {AppProvider} from './src/context/AppContext';
import {ErrorBoundary} from './src/components/ErrorBoundary';
import {HomeScreen} from './src/screens/HomeScreen';
import {SettingsScreen} from './src/screens/SettingsScreen';
import {QiblaScreen} from './src/screens/QiblaScreen';
import {getOnboardingCompleted, initializeStorage} from './src/services/storage';
import {setupNotificationChannel} from './src/services/notifications';
import {reconcileStoredDistrict} from './src/services/location';
import {ThemeRoot, useTheme, lightPalette} from './src/theme';
import {Text} from './src/ui/Text';
import {Touchable} from './src/ui/Touchable';
import {Glyph, type GlyphName} from './src/ui/Glyph';
import {A11Y_MESSAGES, TAB_LABELS} from './src/i18n/tr';
import {OnboardingScreen} from './src/features/onboarding/OnboardingScreen';

const Tab = createBottomTabNavigator();

/**
 * Alt gezinme — ikonsuz.
 *
 * Üç sekme için üç ikon, birbirinden ayırt edilmesi zor ve süs görevi gören
 * çizimlerdi. Yerine üç sütun metin: seçili sekme vurgu renginde ve üstünde
 * ince bir vurgu çizgisi var. Sekme adları etiket ölçeğinde (mono, büyük harf),
 * yani aletin diğer etiketleriyle aynı dil.
 */
const TAB_GLYPHS: Record<string, GlyphName> = {
  Vakitler: 'reminder',
  Kible: 'qibla',
  Ayarlar: 'settings',
};

/**
 * Yüzen alt gezinme (spec 006): zeminden ayrılan yuvarlak bir yüzey, her
 * sekmede glif ve etiket; seçili sekmenin glifi vurgu renginde bir hapın içinde.
 */
function TabBar({state, navigation}: BottomTabBarProps) {
  const {palette, spacing, radius} = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        backgroundColor: palette.background,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xs,
        paddingBottom: insets.bottom + spacing.sm,
      }}>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          backgroundColor: palette.surface,
          borderRadius: radius.bar,
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.xs,
        }}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = TAB_LABELS[route.name] ?? route.name;

          return (
            <Touchable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{selected: focused}}
              accessibilityLabel={A11Y_MESSAGES.tab(label, focused)}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              style={{flex: 1}}
              contentStyle={({pressed}) => ({
                paddingVertical: spacing.xs,
                alignItems: 'center',
                justifyContent: 'center',
                gap: spacing.xs,
                opacity: pressed ? 0.6 : 1,
              })}>
              <View
                style={{
                  width: 56,
                  height: 30,
                  borderRadius: radius.full,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: focused ? palette.accentSoft : 'transparent',
                }}>
                <Glyph
                  name={TAB_GLYPHS[route.name] ?? 'info'}
                  size={20}
                  tone={focused ? 'accent' : 'muted'}
                />
              </View>
              <Text variant="label" tone={focused ? 'accent' : 'muted'}>
                {label}
              </Text>
            </Touchable>
          );
        })}
      </View>
    </View>
  );
}

function AppTabs() {
  return (
    <Tab.Navigator
      tabBar={props => <TabBar {...props} />}
      screenOptions={{headerShown: false}}>
      <Tab.Screen name="Vakitler" component={HomeScreen} />
      <Tab.Screen name="Kible" component={QiblaScreen} />
      <Tab.Screen name="Ayarlar" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function AppContent() {
  const {palette, isDark} = useTheme();

  useEffect(() => {
    setupNotificationChannel().catch(() => {});
  }, []);

  return (
    <NavigationContainer
        theme={{
          dark: isDark,
          colors: {
            primary: palette.accent,
            background: palette.background,
            card: palette.surface,
            text: palette.ink,
            border: palette.hairline,
            notification: palette.accent,
          },
        }}>
      <AppTabs />
    </NavigationContainer>
  );
}

/**
 * İlk açılışta onboarding, sonrasında sekmeler.
 * Konum onboarding'de seçilir; ana ekran GPS izni istemez.
 */
function AppShell() {
  const {isDark} = useTheme();
  const [onboarded, setOnboarded] = useState(getOnboardingCompleted);

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      {onboarded ? (
        <AppContent />
      ) : (
        <OnboardingScreen onFinish={() => setOnboarded(true)} />
      )}
    </>
  );
}

function App(): React.JSX.Element {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initializeStorage().then(() => {
      // Ana ekran bildirimleri ve widget'ı kurmadan önce: kayıtlı ilçe eski
      // (il merkezi) koordinattaysa güncel koordinata taşınır (spec 002).
      reconcileStoredDistrict();
      setReady(true);
    });
  }, []);

  if (!ready) {
    return <BootSplash />;
  }

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{flex: 1}}>
        <SafeAreaProvider>
          <AppProvider>
            <ThemeRoot>
              <AppShell />
            </ThemeRoot>
          </AppProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

function BootSplash() {
  // Depolama hazır değilken tema bilinmiyor; açılış her zaman kâğıt tonunda.
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: lightPalette.background,
      }}>
      <ActivityIndicator color={lightPalette.accent} />
    </View>
  );
}

export default App;
