import {describe, expect, it} from '@jest/globals';

import {scan, type Rule} from './ui-rules';

/**
 * Bugün bilinen ihlaller ve onları kaldıracak görev (specs/003-design-direction/tasks.md).
 * Sayılar tam eşleşmelidir: bir ihlal düzeltildiğinde satır da azaltılır, böylece liste
 * yalnızca küçülür. T037 ve T046 sonunda liste boş olmalı.
 */
const ALLOWED: Record<string, {count: number; task: string}> = {};

const RULES: Rule[] = ['lucide', 'text', 'prop', 'pressable', 'casing'];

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
