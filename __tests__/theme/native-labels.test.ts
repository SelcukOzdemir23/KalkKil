import {describe, expect, it} from '@jest/globals';
import {readFileSync} from 'fs';
import {join} from 'path';

import {PRAYER_LABELS} from '../../src/i18n/tr';

const THEME_CLOCK = join(
  __dirname,
  '../../android/app/src/main/java/com/kalkkil/theme/ThemeClock.kt',
);

describe('ThemeClock vakit adları', () => {
  const source = readFileSync(THEME_CLOCK, 'utf8');

  it('Güneş etiketi JS ile aynı', () => {
    expect(source).toContain(`LABEL_SUNRISE = "${PRAYER_LABELS.sunrise}"`);
  });

  it('Akşam etiketi JS ile aynı', () => {
    expect(source).toContain(`LABEL_MAGHRIB = "${PRAYER_LABELS.maghrib}"`);
  });
});
