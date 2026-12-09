import {describe, expect, it} from '@jest/globals';

import {scan, type Rule} from './ui-rules';

/**
 * Bugün bilinen ihlaller ve onları kaldıracak görev (specs/003-design-direction/tasks.md).
 * Sayılar tam eşleşmelidir: bir ihlal düzeltildiğinde satır da azaltılır, böylece liste
 * yalnızca küçülür. T037 ve T046 sonunda liste boş olmalı.
 */
const ALLOWED: Record<string, {count: number; task: string}> = {
  'App.tsx|pressable': {count: 1, task: 'T046'},
  'src/components/ErrorBoundary.tsx|pressable': {count: 1, task: 'T046'},
  'src/components/ErrorBoundary.tsx|text': {count: 3, task: 'T032'},
  'src/features/onboarding/OnboardingScreen.tsx|lucide': {count: 1, task: 'T033'},
  'src/features/onboarding/OnboardingScreen.tsx|pressable': {count: 1, task: 'T046'},
  'src/features/onboarding/OnboardingScreen.tsx|prop': {count: 2, task: 'T032'},
  'src/features/onboarding/OnboardingScreen.tsx|text': {count: 9, task: 'T032'},
  'src/features/prayer-times/NextPrayerHero.tsx|text': {count: 4, task: 'T032'},
  'src/screens/HomeScreen.tsx|lucide': {count: 1, task: 'T033'},
  'src/screens/HomeScreen.tsx|prop': {count: 2, task: 'T032'},
  'src/screens/HomeScreen.tsx|text': {count: 3, task: 'T032'},
  'src/screens/QiblaScreen.tsx|lucide': {count: 1, task: 'T033'},
  'src/screens/QiblaScreen.tsx|prop': {count: 3, task: 'T032'},
  'src/screens/QiblaScreen.tsx|text': {count: 1, task: 'T032'},
  'src/screens/SettingsScreen.tsx|lucide': {count: 1, task: 'T033'},
  'src/screens/SettingsScreen.tsx|pressable': {count: 1, task: 'T046'},
  'src/screens/SettingsScreen.tsx|prop': {count: 8, task: 'T032'},
  'src/screens/SettingsScreen.tsx|text': {count: 4, task: 'T032'},
  'src/ui/EmptyState.tsx|lucide': {count: 1, task: 'T033'},
};

const RULES: Rule[] = ['lucide', 'text', 'prop', 'pressable'];

describe('Ekran kuralları (kaynak taraması)', () => {
  const violations = scan();

  it.each(RULES)('%s: yalnızca izin listesindeki ihlaller kalır', (rule: Rule) => {
    const counts: Record<string, number> = {};
    for (const v of violations.filter(x => x.rule === rule)) {
      const key = `${v.file}|${rule}`;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    const expected = Object.fromEntries(
      Object.entries(ALLOWED)
        .filter(([key]) => key.endsWith(`|${rule}`))
        .map(([key, value]) => [key, value.count]),
    );
    const details = violations
      .filter(x => x.rule === rule && !(`${x.file}|${rule}` in ALLOWED))
      .map(x => `${x.file}:${x.line} ${x.snippet}`);
    expect({counts, details}).toEqual({counts: expected, details: []});
  });
});
